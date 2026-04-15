const express = require('express');
const router = express.Router();
const revenueStrategyService = require('../services/revenueStrategyService');
const logger = require('../utils/logger');

/**
 * GET /api/analytics/revenue-strategy
 * Returns real-time business performance and efficiency metrics.
 */
router.get('/', async (req, res) => {
    try {
        const metrics = await revenueStrategyService.calculateRevenueStrategyMetrics();
        res.json({
            success: true,
            data: metrics
        });
    } catch (error) {
        logger.error('Error in /api/analytics/revenue-strategy:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch revenue strategy metrics',
            error: error.message
        });
    }
});

module.exports = router;
