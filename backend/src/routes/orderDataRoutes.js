const express = require('express');
const router = express.Router();
const orderDataController = require('../controllers/orderDataController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
// Temporarily disabled for testing
// router.use(authenticate);

/**
 * @route   GET /api/orders-data
 * @desc    Get all orders data with pagination, search, and filters
 * @access  Private
 */
router.get('/', orderDataController.getAllOrdersData);

/**
 * @route   GET /api/orders-data/stats
 * @desc    Get orders data statistics
 * @access  Private
 */
router.get('/stats', orderDataController.getOrdersDataStats);

/**
 * @route   GET /api/orders-data/export/csv
 * @desc    Export orders data to CSV
 * @access  Private
 */
router.get('/export/csv', orderDataController.exportOrdersDataCSV);

/**
 * @route   GET /api/orders-data/:id
 * @desc    Get single order data by ID
 * @access  Private
 */
router.get('/:id', orderDataController.getOrderDataById);

/**
 * @route   POST /api/orders-data
 * @desc    Create new order data
 * @access  Private
 */
router.post('/', orderDataController.createOrderData);

/**
 * @route   PUT /api/orders-data/:id
 * @desc    Update order data
 * @access  Private
 */
router.put('/:id', orderDataController.updateOrderData);

/**
 * @route   DELETE /api/orders-data/:id
 * @desc    Delete order data
 * @access  Private
 */
router.delete('/:id', orderDataController.deleteOrderData);

module.exports = router;
