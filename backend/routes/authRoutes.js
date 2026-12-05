const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateEmailMiddleware } = require('../middleware/validateEmail');
const { isAuthenticated, isFaculty } = require('../middleware/auth');

// Auth endpoints
router.post('/register', validateEmailMiddleware, authController.register);
router.post('/login', validateEmailMiddleware, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);

// Faculty endpoint to fetch students list for dropdowns
router.get('/students', isAuthenticated, isFaculty, authController.getAllStudents);

module.exports = router;
