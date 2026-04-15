const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

/**
 * Order Lifecycle Routes - Aliased to Unified Order Controller
 * Base path: /api/orders/lifecycle
 */

// CRUD
router.post('/', authenticate, orderController.createOrder);
router.get('/', authenticate, orderController.getAllOrders);
router.get('/stats', authenticate, orderController.getOrderStats);
router.get('/:id', authenticate, orderController.getOrderById);

// Status overrides
router.post('/:id/confirm', authenticate, (req, res) => orderController.updateStatus({ ...req, body: { status: 'confirmed' } }, res));
router.post('/:id/status', authenticate, orderController.updateStatus);
router.post('/:id/cancel', authenticate, (req, res) => orderController.updateStatus({ ...req, body: { status: 'cancelled' } }, res));

module.exports = router;
