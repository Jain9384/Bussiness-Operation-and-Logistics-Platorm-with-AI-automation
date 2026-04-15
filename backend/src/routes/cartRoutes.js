const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');

// @route   GET /api/cart
// @desc    Get current user's active cart
// @access  Private
router.get('/', authenticate, cartController.getCart);

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', authenticate, cartController.addToCart);

// @route   PUT /api/cart/:id
// @desc    Update cart item quantity
// @access  Private
router.put('/:id', authenticate, cartController.updateCartItem);

// @route   DELETE /api/cart/:id
// @desc    Remove item from cart
// @access  Private
router.delete('/:id', authenticate, cartController.removeFromCart);

// @route   POST /api/cart/checkout
// @desc    Checkout cart to orders
// @access  Private
router.post('/checkout', authenticate, cartController.checkout);

module.exports = router;
