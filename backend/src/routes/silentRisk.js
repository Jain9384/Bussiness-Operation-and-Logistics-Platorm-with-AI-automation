const express = require('express');
const router = express.Router();
const silentRiskController = require('../controllers/silentRiskController');
const { authenticate } = require('../middleware/auth');

// @route   POST /api/silent-risks
// @desc    Create a new risk
// @access  Private
router.post('/', authenticate, silentRiskController.createRisk);

// @route   GET /api/silent-risks
// @desc    Get all risks
// @access  Private
router.get('/', authenticate, silentRiskController.getAllRisks);

// @route   GET /api/silent-risks/:id
// @desc    Get risk by ID
// @access  Private
router.get('/:id', authenticate, silentRiskController.getRiskById);

// @route   PUT /api/silent-risks/:id
// @desc    Update risk status
// @access  Private
router.put('/:id', authenticate, silentRiskController.updateRisk);

module.exports = router;