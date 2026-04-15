const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

/**
 * Enterprise BI Analytics Routes
 */
router.get('/stock-trend', (req, res) => analyticsController.getStockTrend(req, res));
router.get('/risk-distribution', (req, res) => analyticsController.getRiskDistribution(req, res));
router.get('/revenue-summary', (req, res) => analyticsController.getRevenueSummary(req, res));

module.exports = router;
