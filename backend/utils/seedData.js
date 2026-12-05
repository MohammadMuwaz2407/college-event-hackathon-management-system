const bcrypt = require('bcryptjs');
const User = require('../models/User');
const CourseOrEvent = require('../models/CourseOrEvent');
const Enrollment = require('../models/Enrollment');

async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already populated with initial data.');
      return;
    }

    console.log('Seeding initial college portal data...');

    const defaultPassword = 'password123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(defaultPassword, salt);

    // 1. Create Faculty
    const faculty1 = await User.create({
      name: 'Dr. Kiran Kumar',
      email: 'kiran.kumar@vishnu.edu.in',
      password: hashedPassword,
      role: 'faculty',
      department: 'Computer Science & Engineering',
    });

    const faculty2 = await User.create({
      name: 'Prof. Sarah Smith',
      email: 'sarah.smith@vishnu.edu.in',
      password: hashedPassword,
      role: 'faculty',
      department: 'Information Technology',
    });

    // 2. Create Students
    const student1 = await User.create({
      name: 'Aarav Sharma',
      email: '21b91a0501@vishnu.edu.in',
      password: hashedPassword,
      role: 'student',
      department: 'CSE',
    });

    const student2 = await User.create({
      name: 'Ananya Verma',
      email: '21b91a0502@vishnu.edu.in',
      password: hashedPassword,
      role: 'student',
      department: 'CSE',
    });

    const student3 = await User.create({
      name: 'Rohan Reddy',
      email: '22b91a1205@vishnu.edu.in',
      password: hashedPassword,
      role: 'student',
      department: 'IT',
    });

    const student4 = await User.create({
      name: 'Sneha Patel',
      email: '22b91a0544@vishnu.edu.in',
      password: hashedPassword,
      role: 'student',
      department: 'CSE',
    });

    // 3. Create Events & Courses
    // Notice: Event 1 (Monday 09:00 - 13:00) overlaps with Event 2 (Monday 10:00 - 12:00)
    const event1 = await CourseOrEvent.create({
      title: 'Fullstack Web & Cloud Hackathon 2026',
      type: 'hackathon',
      fromDate: '2026-10-19',
      toDate: '2026-10-19',
      day: 'Monday',
      startTime: '09:00',
      endTime: '13:00',
      venue: 'Innovation & Incubation Lab 4',
      facultyInCharge: faculty1._id,
      facultyName: faculty1.name,
      description: '24-Hour collaborative coding marathon focused on MERN stack, Cloud Native, and scalable architectures.',
      capacity: 50,
    });

    const event2 = await CourseOrEvent.create({
      title: 'Advanced Data Structures & Algorithms',
      type: 'course',
      fromDate: '2026-10-19',
      toDate: '2026-10-19',
      day: 'Monday',
      startTime: '10:00',
      endTime: '12:00',
      venue: 'Academic Block B-201',
      facultyInCharge: faculty1._id,
      facultyName: faculty1.name,
      description: 'Core departmental honors course covering graph algorithms, dynamic programming, and complexity bounds.',
      capacity: 60,
    });

    const event3 = await CourseOrEvent.create({
      title: 'Generative AI & Agentic Systems Workshop',
      type: 'workshop',
      fromDate: '2026-10-21',
      toDate: '2026-10-21',
      day: 'Wednesday',
      startTime: '14:00',
      endTime: '16:30',
      venue: 'Vishnu Central Auditorium & Virtual Stream',
      facultyInCharge: faculty2._id,
      facultyName: faculty2.name,
      description: 'Hands-on practical masterclass exploring LLM agents, tool use, and modern AI application engineering.',
      capacity: 120,
    });

    const event4 = await CourseOrEvent.create({
      title: 'Cybersecurity Capture the Flag (CTF)',
      type: 'hackathon',
      fromDate: '2026-10-23',
      toDate: '2026-10-23',
      day: 'Friday',
      startTime: '10:00',
      endTime: '15:00',
      venue: 'Center of Cyber Defense & Ethical Hacking',
      facultyInCharge: faculty1._id,
      facultyName: faculty1.name,
      description: 'Defensive and offensive cybersecurity competition with jeopardy-style flags and binary challenges.',
      capacity: 40,
    });

    const event5 = await CourseOrEvent.create({
      title: 'Cloud Native Microservices with Docker',
      type: 'course',
      fromDate: '2026-10-22',
      toDate: '2026-10-22',
      day: 'Thursday',
      startTime: '11:00',
      endTime: '13:00',
      venue: 'Computer Center Lab 2',
      facultyInCharge: faculty2._id,
      facultyName: faculty2.name,
      description: 'Practical industry course on containerization, API gateways, and distributed system design.',
      capacity: 55,
    });

    // 4. Enroll Student 1 in Event 1 (Monday 09:00 - 13:00) and Workshop (Wednesday 14:00 - 16:30)
    await Enrollment.create({
      studentId: student1._id,
      eventId: event1._id,
      enrolledAt: new Date(),
    });

    await Enrollment.create({
      studentId: student1._id,
      eventId: event3._id,
      enrolledAt: new Date(),
    });

    // Enroll Student 2 in Event 2 (Monday 10:00 - 12:00)
    await Enrollment.create({
      studentId: student2._id,
      eventId: event2._id,
      enrolledAt: new Date(),
    });

    console.log('✅ College portal seed data created successfully!');
    console.log('Faculty credentials: kiran.kumar@vishnu.edu.in / password123');
    console.log('Student credentials: 21b91a0501@vishnu.edu.in / password123');
  } catch (err) {
    console.error('Seed Error:', err);
  }
}

module.exports = { seedDatabase };
