const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const { authenticate } = require('../middleware/auth');

/**
 * Prediction Routes
 * Routes for AI prediction feedback and monitoring
 */

// Get forecast for an asset
router.get('/forecast/:assetId', authenticate, predictionController.getForecast);

// List available models
router.get('/models', authenticate, predictionController.listModels);

// Submit feedback for a prediction
router.post('/feedback', authenticate, predictionController.submitFeedback);

module.exports = router;
