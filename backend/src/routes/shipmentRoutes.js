const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
// Temporarily disabled for testing
// router.use(authenticate);

/**
 * @route   GET /api/shipments
 * @desc    Get all shipments with pagination, search, and filters
 * @access  Private
 */
router.get('/', shipmentController.getAllShipments);

/**
 * @route   GET /api/shipments/stats
 * @desc    Get shipment statistics
 * @access  Private
 */
router.get('/stats', shipmentController.getShipmentStats);

/**
 * @route   GET /api/shipments/export/csv
 * @desc    Export shipments to CSV
 * @access  Private
 */
router.get('/export/csv', shipmentController.exportShipmentsCSV);

/**
 * @route   GET /api/shipments/:id
 * @desc    Get single shipment by ID
 * @access  Private
 */
router.get('/:id', shipmentController.getShipmentById);

/**
 * @route   POST /api/shipments
 * @desc    Create new shipment
 * @access  Private
 */
router.post('/', shipmentController.createShipment);

/**
 * @route   PUT /api/shipments/:id
 * @desc    Update shipment
 * @access  Private
 */
router.put('/:id', shipmentController.updateShipment);

/**
 * @route   DELETE /api/shipments/:id
 * @desc    Delete shipment
 * @access  Private
 */
router.delete('/:id', shipmentController.deleteShipment);

module.exports = router;
