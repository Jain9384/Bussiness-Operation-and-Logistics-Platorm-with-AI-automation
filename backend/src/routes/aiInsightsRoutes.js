const express = require('express');
const router = express.Router();
const aiInsightsController = require('../controllers/aiInsightsController');
const auth = require('../middleware/auth');
const authenticate = auth.authenticate;

if (!authenticate) {
    console.error('CRITICAL ERROR: authenticate middleware is undefined in aiInsightsRoutes.js');
    console.error('auth export:', auth);
}

// All AI insights routes require authentication
if (authenticate) {
    router.use(authenticate);
} else {
    // Fallback/Warning - fail loudly or allow? 
    // Failing loudly is better than security hole, but crashing server prevents debugging.
    // Let's create a dummy middleware that logs error
    router.use((req, res, next) => {
        console.error('Authentication middleware missing, blocking request');
        res.status(500).json({ error: 'Internal Server Error: Auth Middleware Missing' });
    });
}

// GET /api/ai/demand-forecast?period=7|30
router.get('/demand-forecast', aiInsightsController.getDemandForecast);

// GET /api/ai/bottlenecks
router.get('/bottlenecks', aiInsightsController.detectBottlenecks);

// GET /api/ai/risk-alerts
router.get('/risk-alerts', aiInsightsController.getRiskAlerts);

// GET /api/ai/recommendations
router.get('/recommendations', aiInsightsController.getRecommendations);

// POST /api/ai/explain
router.post('/explain', aiInsightsController.explainRisk);

// POST /api/ai/query
router.post('/query', aiInsightsController.querySystem);

// POST /api/ai/execute-risk-action
router.post('/execute-risk-action', aiInsightsController.executeRiskAction);

// GET /api/ai/summary
router.get('/summary', aiInsightsController.getExecutiveSummary);

// GET /api/ai/inventory/low-stock
router.get('/inventory/low-stock', aiInsightsController.getLowStockInventory);

module.exports = router;
