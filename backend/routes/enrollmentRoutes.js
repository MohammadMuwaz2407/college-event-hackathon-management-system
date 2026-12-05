const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const { isAuthenticated, isFaculty } = require('../middleware/auth');

// Student schedule (student views own, faculty can pass ?studentId=...)
router.get('/my-schedule', isAuthenticated, enrollmentController.getStudentSchedule);

// Pre-check collision simulation endpoint for frontend live feedback
router.get('/check-conflict', isAuthenticated, enrollmentController.previewConflict);

// Faculty protected endpoints
router.post('/allot', isAuthenticated, isFaculty, enrollmentController.enrollStudent);
router.delete('/:enrollmentId', isAuthenticated, isFaculty, enrollmentController.removeStudentFromEvent);
router.get('/all', isAuthenticated, isFaculty, enrollmentController.getAllAllotments);

module.exports = router;
