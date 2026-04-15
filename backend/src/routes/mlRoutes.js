const express = require('express');
const router = express.Router();
const mlController = require('../controllers/mlController');

// @route   POST /api/ml/predict-delay
// @desc    Heuristic delay prediction for a single order
router.post('/predict-delay', mlController.predictDelay);

// @route   POST /api/ml/run
// @desc    Execute full ML prediction pipeline (ensemble forecast → persist to DB)
router.post('/run', mlController.runPredictionPipeline);

// @route   GET /api/ml/predictions
// @desc    Fetch latest predictions from sales_predictions table
router.get('/predictions', mlController.getPredictions);

module.exports = router;
