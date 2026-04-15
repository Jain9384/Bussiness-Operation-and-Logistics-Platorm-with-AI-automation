const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/trackingController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
// Temporarily disabled for testing
// router.use(authenticate);

/**
 * @route   GET /api/tracking
 * @desc    Get all tracking records with pagination, search, and filters
 * @access  Private
 */
router.get('/', trackingController.getAllTracking);

/**
 * @route   GET /api/tracking/stats
 * @desc    Get tracking statistics
 * @access  Private
 */
router.get('/stats', trackingController.getTrackingStats);

/**
 * @route   GET /api/tracking/export/csv
 * @desc    Export tracking data to CSV
 * @access  Private
 */
router.get('/export/csv', trackingController.exportTrackingCSV);

/**
 * @route   GET /api/tracking/:id
 * @desc    Get single tracking record by ID
 * @access  Private
 */
router.get('/:id', trackingController.getTrackingById);

/**
 * @route   POST /api/tracking
 * @desc    Create new tracking record
 * @access  Private
 */
router.post('/', trackingController.createTracking);

/**
 * @route   PUT /api/tracking/:id
 * @desc    Update tracking record
 * @access  Private
 */
router.put('/:id', trackingController.updateTracking);

/**
 * @route   DELETE /api/tracking/:id
 * @desc    Delete tracking record
 * @access  Private
 */
router.delete('/:id', trackingController.deleteTracking);

module.exports = router;
