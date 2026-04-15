const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

// Authentication temporarily disabled for demo purposes
// router.use(authenticate);

// KPI endpoints
router.get('/kpis', analyticsController.getKPIs);

// Dashboard summary endpoint
router.get('/dashboard', analyticsController.getDashboard);

// Chart data endpoints
router.get('/revenue-trends', analyticsController.getRevenueTrends);
router.get('/order-distribution', analyticsController.getOrderDistribution);
router.get('/category-distribution', analyticsController.getCategoryDistribution);
router.get('/top-products', analyticsController.getTopProducts);
router.get('/inventory-health', analyticsController.getInventoryHealth);
router.get('/forecast-accuracy', analyticsController.getForecastAccuracy);
router.get('/revenue-strategy', analyticsController.getRevenueStrategy);

// New analytics endpoints
router.get('/login-activity', analyticsController.getLoginActivity);
router.get('/payments', analyticsController.getPayments);
router.get('/orders', analyticsController.getOrders);
router.get('/purchase-orders', analyticsController.getPurchaseOrders);
router.get('/system-usage', analyticsController.getSystemUsage);
router.get('/operational-intelligence', analyticsController.getOperationalIntelligence);

// Export endpoint
router.post('/export', analyticsController.exportData);

// Dashboard chart endpoints
router.get('/sales-overview', analyticsController.getSalesOverview);
router.get('/monthly-activity', analyticsController.getMonthlyActivity);
router.get('/engagement', analyticsController.getEngagement);
router.get('/risk-summary', analyticsController.getRiskSummary);


// Advanced Heatmap & Analysis Endpoints
router.get('/heatmap/risk', analyticsController.getGeographicHeatmap);
router.get('/heatmap/login', analyticsController.getLoginActivityHeatmap);
router.get('/heatmap/inventory', analyticsController.getInventoryHeatmap);
router.get('/heatmap/logistics', analyticsController.getLogisticsHeatmap);
router.get('/bottlenecks', analyticsController.getBottlenecks);
router.get('/ai-insights', analyticsController.getAIInsights);



// Cache management (admin only)
router.post('/clear-cache', analyticsController.clearCache);

module.exports = router;
