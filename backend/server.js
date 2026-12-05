require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const bodyParser = require('body-parser');

const connectDB = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

// Route imports
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB Database
connectDB().then(async () => {
  await seedDatabase();
}).catch((err) => {
  console.error('Database initialization warning:', err.message);
});

// Middleware stack
// 1. CORS Configuration for React Frontend
app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174',
      'http://localhost:3000',
    ],
    credentials: true, // Allow cookies over CORS
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 2. Cookie Parser
app.use(cookieParser('vishnu_portal_secret_key_2026'));

// 3. Body Parsers
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 4. Express Session with Secure Cookie
app.use(
  session({
    name: 'vishnu_portal_sid',
    secret: process.env.SESSION_SECRET || 'vishnu_college_super_secure_session_secret_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true only in HTTPS production
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
      sameSite: 'lax',
    },
  })
);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    portal: 'College Event & Hackathon Management System',
    timestamp: new Date().toISOString(),
    sessionUser: req.session ? req.session.user : null,
  });
});

// RESTful API Routes (Controller-Route-Middleware pattern)
const authController = require('./controllers/authController');
const { validateEmailMiddleware } = require('./middleware/validateEmail');
app.post('/api/register', validateEmailMiddleware, authController.register);

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 College Portal API Server running on port ${PORT}`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});

module.exports = app;
