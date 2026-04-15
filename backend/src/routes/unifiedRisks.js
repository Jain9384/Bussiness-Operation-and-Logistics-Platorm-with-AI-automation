/**
 * Unified Risks Routes
 */
const express = require('express');
const router = express.Router();
const unifiedRiskController = require('../controllers/unifiedRiskController');

// Define routes matching the React dashboard API requests
router.get('/dashboard/stats', unifiedRiskController.getDashboardStats);
router.get('/timeline', unifiedRiskController.getRiskTimeline);
router.get('/predictions', unifiedRiskController.getRiskPredictions);
router.get('/', unifiedRiskController.listRisks);
router.post('/:risk_id/mitigate', unifiedRiskController.applyMitigation);
router.post('/collect', unifiedRiskController.triggerCollection);

module.exports = router;
