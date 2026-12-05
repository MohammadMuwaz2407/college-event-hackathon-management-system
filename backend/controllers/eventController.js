const CourseOrEvent = require('../models/CourseOrEvent');
const Enrollment = require('../models/Enrollment');
const { timeToMinutes } = require('../utils/timeUtils');

// Get all events/courses
exports.getAllEvents = async (req, res) => {
  try {
    const events = await CourseOrEvent.find().sort({ createdAt: -1 });

    // Attach participant counts to each event and normalize display day
    const eventsWithCounts = await Promise.all(
      events.map(async (ev) => {
        const count = await Enrollment.countDocuments({ eventId: ev._id });
        const evObj = ev.toObject();
        if (evObj.fromDate) {
          evObj.day =
            evObj.toDate && evObj.toDate !== evObj.fromDate
              ? `${evObj.fromDate} to ${evObj.toDate}`
              : evObj.fromDate;
        }
        return {
          ...evObj,
          participantCount: count,
        };
      })
    );

    res.json(eventsWithCounts);
  } catch (error) {
    console.error('Fetch Events Error:', error);
    res.status(500).json({ error: 'Failed to retrieve events.' });
  }
};

// Get single event by ID with enrolled participants
exports.getEventById = async (req, res) => {
  try {
    const event = await CourseOrEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const enrollments = await Enrollment.find({ eventId: event._id }).populate(
      'studentId',
      'name email department'
    );

    const participants = enrollments.map((enr) => ({
      enrollmentId: enr._id,
      enrolledAt: enr.enrolledAt,
      student: enr.studentId,
    }));

    const evObj = event.toObject();
    if (evObj.fromDate) {
      evObj.day =
        evObj.toDate && evObj.toDate !== evObj.fromDate
          ? `${evObj.fromDate} to ${evObj.toDate}`
          : evObj.fromDate;
    }

    res.json({
      ...evObj,
      participants,
    });
  } catch (error) {
    console.error('Fetch Event Details Error:', error);
    res.status(500).json({ error: 'Failed to retrieve event details.' });
  }
};

// Create a new Course or Event (Faculty only)
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      type,
      fromDate,
      toDate,
      day,
      startTime,
      endTime,
      venue,
      description,
      capacity,
    } = req.body;

    if (!title || !type || !startTime || !endTime || !venue) {
      return res.status(400).json({
        error: 'Title, type, startTime, endTime, and venue are all required.',
      });
    }

    // Determine day string from fromDate/toDate or day
    let computedDay = (day && day.trim()) || '';
    if (!computedDay && fromDate) {
      computedDay = toDate && toDate !== fromDate ? `${fromDate} to ${toDate}` : fromDate;
    }
    if (!computedDay) {
      computedDay = 'Scheduled Session';
    }

    // Validate that startTime is before endTime
    const sMinutes = timeToMinutes(startTime);
    const eMinutes = timeToMinutes(endTime);
    if (sMinutes >= eMinutes) {
      return res.status(400).json({
        error: 'Start time must be strictly earlier than end time.',
      });
    }

    const newEvent = new CourseOrEvent({
      title: title.trim(),
      type,
      fromDate: fromDate ? fromDate.trim() : '',
      toDate: toDate ? toDate.trim() : (fromDate ? fromDate.trim() : ''),
      day: computedDay,
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      venue: venue.trim(),
      description: description ? description.trim() : '',
      capacity: capacity ? parseInt(capacity, 10) : 60,
      facultyInCharge: req.session.user.id,
      facultyName: req.session.user.name,
    });

    await newEvent.save();
    res.status(201).json({
      message: 'Event created successfully.',
      event: newEvent,
    });
  } catch (error) {
    console.error('Create Event Error:', error);
    res.status(500).json({ error: 'Failed to create event.' });
  }
};

// Update an existing event (Faculty only)
exports.updateEvent = async (req, res) => {
  try {
    const {
      title,
      type,
      fromDate,
      toDate,
      day,
      startTime,
      endTime,
      venue,
      description,
      capacity,
    } = req.body;

    const event = await CourseOrEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (startTime && endTime) {
      const sMinutes = timeToMinutes(startTime);
      const eMinutes = timeToMinutes(endTime);
      if (sMinutes >= eMinutes) {
        return res.status(400).json({
          error: 'Start time must be strictly earlier than end time.',
        });
      }
    }

    if (title) event.title = title.trim();
    if (type) event.type = type;
    if (fromDate) event.fromDate = fromDate.trim();
    if (toDate) event.toDate = toDate.trim();
    if (day) {
      event.day = day.trim();
    } else if (fromDate) {
      event.day = toDate && toDate !== fromDate ? `${fromDate} to ${toDate}` : fromDate;
    }
    if (startTime) event.startTime = startTime.trim();
    if (endTime) event.endTime = endTime.trim();
    if (venue) event.venue = venue.trim();
    if (description !== undefined) event.description = description.trim();
    if (capacity !== undefined) event.capacity = parseInt(capacity, 10);

    await event.save();
    res.json({
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    console.error('Update Event Error:', error);
    res.status(500).json({ error: 'Failed to update event.' });
  }
};

// Delete an event and clean up enrollments (Faculty only)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await CourseOrEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Remove all associated enrollments
    await Enrollment.deleteMany({ eventId: event._id });
    await CourseOrEvent.findByIdAndDelete(event._id);

    res.json({ message: 'Event and associated enrollments removed successfully.' });
  } catch (error) {
    console.error('Delete Event Error:', error);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
};
