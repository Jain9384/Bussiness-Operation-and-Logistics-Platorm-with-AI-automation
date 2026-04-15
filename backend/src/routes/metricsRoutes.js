const express = require('express');
const router = express.Router();
const metricsController = require('../controllers/metricsController');

// Real-time Dashboard KPI Endpoints
router.get('/revenue', metricsController.getRevenue);
router.get('/orders', metricsController.getOrdersCount);
router.get('/fulfillment', metricsController.getFulfillmentRate);
router.get('/sla', metricsController.getSLABreaches);

// Combined Dashboard data
router.get('/summary', metricsController.getAllMetrics);

module.exports = router;
