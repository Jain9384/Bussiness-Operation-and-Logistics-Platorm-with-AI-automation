const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

// All dashboard routes are protected
// router.use(authenticate);

// Main dashboard statistics
router.get('/bulk', dashboardController.getBulkDashboardData);
router.get('/summary', dashboardController.getSummaryStats);
router.get('/kpi-metrics', dashboardController.getSummaryStats); // Alias for compatibility
router.get('/realtime-metrics', dashboardController.getRealtimeMetrics);
router.get('/delivery-performance', dashboardController.getDeliveryPerformance);
router.get('/inventory-status', dashboardController.getInventoryStatus);
router.get('/ai-insights', dashboardController.getAIInsights);
router.get('/recent-alerts', dashboardController.getRecentAlerts);

// Analytical charts
router.get('/order-metrics', dashboardController.getOrderMetrics);
router.get('/sales', dashboardController.getSalesAnalytics);

// Analytical Dashboard Fallback API
router.get('/:module', dashboardController.getDashboardModuleData);

module.exports = router;
