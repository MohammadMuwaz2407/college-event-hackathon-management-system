const Enrollment = require('../models/Enrollment');
const CourseOrEvent = require('../models/CourseOrEvent');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { hasEventOverlap } = require('../utils/timeUtils');

// Helper to check for schedule conflict for a student against a candidate event
async function checkStudentScheduleConflict(studentId, candidateEvent) {
  // Get all events currently enrolled by this student
  const studentEnrollments = await Enrollment.find({ studentId }).populate('eventId');

  for (const enr of studentEnrollments) {
    const existingEvent = enr.eventId;
    if (!existingEvent) continue;

    // Skip comparing with the exact same event if already enrolled
    if (existingEvent._id.toString() === candidateEvent._id.toString()) {
      continue;
    }

    // Check collision considering dates / day and time
    const isConflict = hasEventOverlap(candidateEvent, existingEvent);

    if (isConflict) {
      return {
        hasConflict: true,
        conflictingEvent: existingEvent,
      };
    }
  }

  return { hasConflict: false };
}

// Enroll/Allot a student to an event (Faculty guarded)
// Supports both selecting studentId OR entering studentName + studentNumber separately
exports.enrollStudent = async (req, res) => {
  try {
    const { studentId, studentName, studentNumber, eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ error: 'Course or Event ID is required.' });
    }

    let student = null;

    if (studentId) {
      student = await User.findById(studentId);
    } else if (studentNumber) {
      // Normalize registration number into student email
      const reg = studentNumber.trim().toLowerCase().replace('@vishnu.edu.in', '');
      const studentEmail = `${reg}@vishnu.edu.in`;

      student = await User.findOne({ email: studentEmail });

      if (!student) {
        // If student does not exist yet in database, automatically create student record
        const defaultPassword = 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(defaultPassword, salt);

        student = new User({
          name: (studentName && studentName.trim()) || `Student ${reg.toUpperCase()}`,
          email: studentEmail,
          password: hashedPassword,
          role: 'student',
          department: 'Computer Science & Engineering',
        });
        await student.save();
      } else if (studentName && studentName.trim()) {
        // Update name if specified
        student.name = studentName.trim();
        await student.save();
      }
    } else {
      return res.status(400).json({
        error: 'Please provide either studentId or studentName and studentNumber.',
      });
    }

    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Valid student account not found.' });
    }

    // Validate target event exists
    const targetEvent = await CourseOrEvent.findById(eventId);
    if (!targetEvent) {
      return res.status(404).json({ error: 'Course or Event not found.' });
    }

    // Check if student is already enrolled in this exact event
    const existingEnrollment = await Enrollment.findOne({
      studentId: student._id,
      eventId: targetEvent._id,
    });
    if (existingEnrollment) {
      return res.status(400).json({ error: 'Student is already enrolled in this course/event.' });
    }

    // Check capacity
    const currentEnrolledCount = await Enrollment.countDocuments({ eventId: targetEvent._id });
    if (targetEvent.capacity && currentEnrolledCount >= targetEvent.capacity) {
      return res.status(400).json({ error: 'Event capacity reached.' });
    }

    // === SCHEDULE COLLISION & CLASH PREVENTION ENGINE ===
    const conflictResult = await checkStudentScheduleConflict(student._id, targetEvent);
    if (conflictResult.hasConflict) {
      const conf = conflictResult.conflictingEvent;
      return res.status(400).json({
        error:
          'Schedule conflict: Student already has a session allotted during this time slot.',
        conflictDetails: {
          conflictingEventTitle: conf.title,
          day: conf.day || (conf.fromDate ? `${conf.fromDate} to ${conf.toDate}` : ''),
          time: `${conf.startTime} - ${conf.endTime}`,
        },
      });
    }

    // No collision: Create enrollment
    const newEnrollment = new Enrollment({
      studentId: student._id,
      eventId: targetEvent._id,
      enrolledAt: new Date(),
    });

    await newEnrollment.save();

    res.status(201).json({
      message: `Student ${student.name} added successfully without schedule conflicts.`,
      enrollment: newEnrollment,
      student,
    });
  } catch (error) {
    console.error('Enrollment Error:', error);
    res.status(500).json({ error: 'Server error during student allotment.' });
  }
};

// Check conflict endpoint for real-time frontend pre-check / banners
exports.previewConflict = async (req, res) => {
  try {
    const { studentId, studentNumber, eventId } = req.query;

    if (!eventId) {
      return res.status(400).json({ error: 'eventId parameter is required.' });
    }

    let student = null;
    if (studentId) {
      student = await User.findById(studentId);
    } else if (studentNumber) {
      const reg = studentNumber.trim().toLowerCase().replace('@vishnu.edu.in', '');
      const studentEmail = `${reg}@vishnu.edu.in`;
      student = await User.findOne({ email: studentEmail });
    }

    if (!student) {
      return res.json({
        hasConflict: false,
        message: 'New student (no prior schedule recorded).',
      });
    }

    const targetEvent = await CourseOrEvent.findById(eventId);
    if (!targetEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const alreadyEnrolled = await Enrollment.findOne({
      studentId: student._id,
      eventId: targetEvent._id,
    });
    if (alreadyEnrolled) {
      return res.json({
        hasConflict: false,
        isAlreadyEnrolled: true,
        message: 'Student is already enrolled in this event.',
      });
    }

    const conflictResult = await checkStudentScheduleConflict(student._id, targetEvent);
    if (conflictResult.hasConflict) {
      const conf = conflictResult.conflictingEvent;
      return res.json({
        hasConflict: true,
        error:
          'Schedule conflict: Student already has a session allotted during this time slot.',
        conflictingEvent: {
          id: conf._id,
          title: conf.title,
          day: conf.day || (conf.fromDate ? `${conf.fromDate} to ${conf.toDate}` : ''),
          startTime: conf.startTime,
          endTime: conf.endTime,
          type: conf.type,
        },
      });
    }

    return res.json({
      hasConflict: false,
      message: 'Slot is available. No schedule collision detected.',
    });
  } catch (error) {
    console.error('Preview Conflict Error:', error);
    res.status(500).json({ error: 'Error checking schedule conflict.' });
  }
};

// Remove student from an event / delete enrollment (Faculty only)
exports.removeStudentFromEvent = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment record not found.' });
    }

    await Enrollment.findByIdAndDelete(enrollmentId);

    res.json({ message: 'Student successfully removed from the event participant list.' });
  } catch (error) {
    console.error('Remove Student Error:', error);
    res.status(500).json({ error: 'Failed to remove student from event.' });
  }
};

// Get current student's registered schedule / enrollments
exports.getStudentSchedule = async (req, res) => {
  try {
    let studentId = req.session.user.id;
    if (req.session.user.role === 'faculty' && req.query.studentId) {
      studentId = req.query.studentId;
    }

    const enrollments = await Enrollment.find({ studentId })
      .populate('eventId')
      .sort({ enrolledAt: -1 });

    const schedule = enrollments
      .filter((enr) => enr.eventId != null)
      .map((enr) => {
        const ev = enr.eventId.toObject ? enr.eventId.toObject() : enr.eventId;
        if (ev.fromDate) {
          ev.day =
            ev.toDate && ev.toDate !== ev.fromDate
              ? `${ev.fromDate} to ${ev.toDate}`
              : ev.fromDate;
        }
        return {
          enrollmentId: enr._id,
          enrolledAt: enr.enrolledAt,
          event: ev,
        };
      });

    res.json(schedule);
  } catch (error) {
    console.error('Get Student Schedule Error:', error);
    res.status(500).json({ error: 'Failed to fetch student schedule.' });
  }
};

// Get all allotments across the system (Faculty view)
exports.getAllAllotments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('studentId', 'name email department')
      .populate('eventId', 'title type day fromDate toDate startTime endTime venue')
      .sort({ createdAt: -1 });

    const normalized = enrollments.map((enr) => {
      const obj = enr.toObject();
      if (obj.eventId && obj.eventId.fromDate) {
        obj.eventId.day =
          obj.eventId.toDate && obj.eventId.toDate !== obj.eventId.fromDate
            ? `${obj.eventId.fromDate} to ${obj.eventId.toDate}`
            : obj.eventId.fromDate;
      }
      return obj;
    });

    res.json(normalized);
  } catch (error) {
    console.error('Get All Allotments Error:', error);
    res.status(500).json({ error: 'Failed to fetch allotments.' });
  }
};
