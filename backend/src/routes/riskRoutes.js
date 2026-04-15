const express = require('express');
const router = express.Router();
const riskController = require('../controllers/riskController');
const { authenticate } = require('../middleware/auth');

console.log('DEBUG: riskRoutes.js loaded');
// @route   GET /api/risks
// @desc    Get all active risks (Unified Engine)
router.get('/', riskController.getActiveRisks);

// Specific named routes MUST come before /:id wildcard
router.get('/order-risks', riskController.getOrderRisks);
router.get('/orders', riskController.getOrderRisks);
router.get('/inventory', riskController.getInventoryRisks);
router.get('/stats', riskController.getRiskStats);
router.get('/dashboard', riskController.getDashboardSummary);
router.get('/score/history', riskController.getRiskTrajectory);
router.get('/trajectory', riskController.getRiskTrajectory);
router.get('/history', riskController.getActiveRisks);

// Alerts
router.get('/alerts/unacknowledged', riskController.getUnacknowledgedAlerts);
router.get('/alerts/escalated', riskController.getEscalatedAlerts);
router.post('/alerts/:id/acknowledge', riskController.acknowledgeAlert);
router.post('/alerts/:id/resolve', riskController.resolveAlert);

// Scans
router.post('/scan', riskController.scanInventoryRisks);
router.post('/scan-inventory', riskController.scanInventoryRisks);
router.post('/:id/resolve', riskController.resolveRisk);

// Wildcard LAST to avoid shadowing
router.get('/:id', riskController.getRiskDetails);

module.exports = router;
