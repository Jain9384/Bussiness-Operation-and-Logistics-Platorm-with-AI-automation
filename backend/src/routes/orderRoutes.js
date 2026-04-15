const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

// @route   POST /api/orders
// @desc    Create a new order with AGI risk check
router.post('/', orderController.createOrder);

// @route   POST /api/orders/send-verification
// @desc    Send a 6-digit verification code to the client email
router.post('/send-verification', orderController.sendVerificationCode);

// @route   POST /api/orders/create
// @desc    Execute order endpoint adhering to required JSON payload structure
router.post('/create', orderController.executeOrder);

// Static GET routes MUST come before /:id to prevent shadowing
router.get('/stats', orderController.getOrderStats);
router.get('/delayed', orderController.getDelayedOrders);
router.get('/delay-heatmap', orderController.getDelayHeatmap);
router.get('/', orderController.getAllOrders);

// Dynamic GET routes
router.get('/:id/timeline', orderController.getOrderTimeline);
router.get('/:id', orderController.getOrderById);

// PUT routes - specific paths before generic /:id
router.post('/:id/return', orderController.returnOrder);
router.put('/:id/status', orderController.updateStatus);
router.put('/:id/assign', orderController.assignOrder);
router.put('/:id', orderController.updateOrder);
router.delete('/:id', orderController.deleteOrder);

module.exports = router;
