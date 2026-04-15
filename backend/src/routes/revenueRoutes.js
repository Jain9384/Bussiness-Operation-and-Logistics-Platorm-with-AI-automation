const express = require('express');
const router = express.Router();
const revenueController = require('../controllers/revenueController');
const { authenticate } = require('../middleware/auth');

// All revenue routes require authentication
router.use(authenticate);

// @route   GET /api/revenue/overview
// @desc    Get revenue dashboard summary (today, week, month, YTD)
// @access  Private
router.get('/overview', revenueController.getOverview);

// @route   GET /api/revenue/by-period
// @desc    Get revenue by time period (daily/weekly/monthly)
// @access  Private
router.get('/by-period', revenueController.getByPeriod);

// @route   GET /api/revenue/by-product
// @desc    Get revenue breakdown by product
// @access  Private
router.get('/by-product', revenueController.getByProduct);

// @route   GET /api/revenue/by-category
// @desc    Get revenue breakdown by category
// @access  Private
router.get('/by-category', revenueController.getByCategory);

// @route   GET /api/revenue/anomalies
// @desc    Get detected revenue anomalies
// @access  Private
router.get('/anomalies', revenueController.getAnomalies);

// @route   GET /api/revenue/forecast
// @desc    Get revenue forecast for next N periods
// @access  Private
router.get('/forecast', revenueController.getForecast);

// @route   GET /api/revenue/trends
// @desc    Get revenue trend analysis
// @access  Private
router.get('/trends', revenueController.getTrends);

module.exports = router;
