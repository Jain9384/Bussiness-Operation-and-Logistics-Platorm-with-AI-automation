const express = require('express');
const router = express.Router();
const productRiskController = require('../controllers/productRiskController');
const { authenticate } = require('../middleware/auth');

/**
 * Product Risk Assessment Routes
 * All routes require authentication
 */

// Get all products with risk assessments (with filtering, sorting, pagination)
router.get('/risk-assessment', authenticate, productRiskController.getAllProductRisks);

// Get risk summary statistics
router.get('/risk-summary', authenticate, productRiskController.getRiskSummary);

// Get detailed risk assessment for a specific product
router.get('/:id/risk-details', authenticate, productRiskController.getProductRiskDetails);

// Get historical risk trends for a product
router.get('/:id/risk-history', authenticate, productRiskController.getProductRiskHistory);

// Trigger immediate risk assessment for a specific product
router.post('/:id/assess-risk', authenticate, productRiskController.assessProductRisk);

// Acknowledge risk for a product
router.put('/:id/acknowledge-risk', authenticate, productRiskController.acknowledgeRisk);

// Execute a specific recommendation
router.post('/:id/execute-recommendation', authenticate, productRiskController.executeRecommendation);

// Trigger bulk risk assessment for all products (admin only)
router.post('/assess-all', authenticate, productRiskController.assessAllProducts);

module.exports = router;
