const express = require('express');
const router = express.Router();
const aiOrderHandler = require('../controllers/aiOrderHandler');
const { authenticate } = require('../middleware/auth');

/**
 * AI Action Routes — AI Assistant direct action endpoints
 *
 * GET  /api/ai/inventory-products  — Live inventory list for order creation UI
 * POST /api/ai/create-order        — Create an order via AI Assistant
 */

router.get('/inventory-products', authenticate, aiOrderHandler.getInventoryProducts);
router.post('/create-order', authenticate, aiOrderHandler.createOrder);

module.exports = router;
