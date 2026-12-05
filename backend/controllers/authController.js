const bcrypt = require('bcryptjs');
const User = require('../models/User');
const {
  STUDENT_EMAIL_REGEX,
  FACULTY_EMAIL_REGEX,
  validateRoleEmail,
} = require('../middleware/validateEmail');

// Register a new user (Student or Faculty)
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Please provide all required fields.' });
    }

    if (!['student', 'faculty'].includes(role)) {
      return res.status(400).json({ error: "Role must be 'student' or 'faculty'." });
    }

    // Validate email format strictly
    const emailValidation = validateRoleEmail(email, role);
    if (!emailValidation.isValid) {
      return res.status(400).json({ error: emailValidation.error });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // Enforce Registration Capacity Limits in MongoDB
    if (role === 'faculty') {
      const facultyCount = await User.countDocuments({ role: 'faculty' });
      if (facultyCount >= 8) {
        return res.status(400).json({
          error: 'Registration full: Maximum limit of 8 faculty/admin accounts has been reached.',
        });
      }
    } else if (role === 'student') {
      const studentCount = await User.countDocuments({ role: 'student' });
      if (studentCount >= 70) {
        return res.status(400).json({
          error: 'Registration full: Maximum limit of 70 student accounts has been reached.',
        });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role,
      department: department ? department.trim() : 'CSE',
    });

    await newUser.save();

    // Set session
    req.session.user = {
      id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      department: newUser.department,
    };

    res.status(201).json({
      message: 'Registration successful',
      user: req.session.user,
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Server error during registration.' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Detect role from email pattern
    let detectedRole = null;
    if (STUDENT_EMAIL_REGEX.test(cleanEmail)) {
      detectedRole = 'student';
    } else if (FACULTY_EMAIL_REGEX.test(cleanEmail)) {
      detectedRole = 'faculty';
    } else {
      return res.status(400).json({
        error:
          'Invalid institutional email format. Students must use <reg_number>@vishnu.edu.in, and Faculty must use <name>@vishnu.edu.in',
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. User not found.' });
    }

    // Compare password (support both bcrypt hashed and plain text fallback for initial seeds)
    let isMatch = false;
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = user.password === password;
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
    }

    // Store role and user in session
    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    };

    res.json({
      message: 'Login successful',
      user: req.session.user,
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
};

// Get currently authenticated session user
exports.getCurrentUser = (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ user: req.session.user });
  }
  return res.json({ user: null });
};

// Logout user and clear session
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out. Please try again.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out successfully' });
  });
};

// Get list of all students (for faculty participant allocation dropdown)
exports.getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .sort({ name: 1 });
    res.json(students);
  } catch (error) {
    console.error('Fetch Students Error:', error);
    res.status(500).json({ error: 'Error fetching students.' });
  }
};
