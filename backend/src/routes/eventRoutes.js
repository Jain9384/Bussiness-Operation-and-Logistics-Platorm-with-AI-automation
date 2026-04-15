const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');

// @route   POST /api/events
// @desc    Create a new event
// @access  Private
router.post('/', authenticate, eventController.createEvent);

// @route   GET /api/events
// @desc    Get all events
// @access  Private
router.get('/', authenticate, eventController.getAllEvents);

// @route   GET /api/events/:id
// @desc    Get event by ID
// @access  Private
router.get('/:id', authenticate, eventController.getEventById);

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Private
router.put('/:id', authenticate, eventController.updateEvent);

// @route   DELETE /api/events/:id
// @desc    Cancel event
// @access  Private
router.delete('/:id', authenticate, eventController.cancelEvent);

module.exports = router;
