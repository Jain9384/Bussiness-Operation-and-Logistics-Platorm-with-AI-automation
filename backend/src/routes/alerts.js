const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authenticate } = require('../middleware/auth');

// @route   POST /api/alerts
// @desc    Create a new alert
// @access  Private
router.post('/', authenticate, alertController.createAlert);

// @route   GET /api/alerts
// @desc    Get all alerts
// @access  Private
router.get('/', authenticate, alertController.getAllAlerts);

// @route   GET /api/alerts/:id
// @desc    Get alert by ID
// @access  Private
router.get('/:id', authenticate, alertController.getAlertById);

// @route   PUT /api/alerts/:id/acknowledge
// @desc    Acknowledge alert
// @access  Private
router.put('/:id/acknowledge', authenticate, alertController.acknowledgeAlert);

// @route   PUT /api/alerts/:id/resolve
// @desc    Resolve alert
// @access  Private
router.put('/:id/resolve', authenticate, alertController.resolveAlert);

module.exports = router;
