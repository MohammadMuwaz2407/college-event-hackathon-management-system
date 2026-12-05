const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { isAuthenticated, isFaculty } = require('../middleware/auth');

// Public/Authenticated read endpoints
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// Protected Faculty-only endpoints
router.post('/', isAuthenticated, isFaculty, eventController.createEvent);
router.put('/:id', isAuthenticated, isFaculty, eventController.updateEvent);
router.delete('/:id', isAuthenticated, isFaculty, eventController.deleteEvent);

module.exports = router;
