const aiInsightsService = require('../services/aiInsightsService');

/**
 * Get demand forecast
 */
exports.getDemandForecast = async (req, res) => {
    try {
        const { period } = req.query;
        const forecast = await aiInsightsService.getDemandForecast(parseInt(period) || 7);

        res.status(200).json({
            success: true,
            data: forecast
        });
    } catch (error) {
        console.error('Error getting demand forecast:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate demand forecast',
            message: error.message
        });
    }
};

/**
 * Detect bottlenecks
 */
exports.detectBottlenecks = async (req, res) => {
    try {
        const bottlenecks = await aiInsightsService.detectBottlenecks();

        res.status(200).json({
            success: true,
            data: bottlenecks
        });
    } catch (error) {
        console.error('Error detecting bottlenecks:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to detect bottlenecks',
            message: error.message
        });
    }
};

/**
 * Get risk alerts
 */
exports.getRiskAlerts = async (req, res) => {
    try {
        const alerts = await aiInsightsService.getRiskAlerts();

        res.status(200).json({
            success: true,
            data: alerts
        });
    } catch (error) {
        console.error('Error getting risk alerts:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get risk alerts',
            message: error.message
        });
    }
};

/**
 * Get AI recommendations
 */
exports.getRecommendations = async (req, res) => {
    try {
        const recommendations = await aiInsightsService.getRecommendations();

        res.status(200).json({
            success: true,
            data: recommendations
        });
    } catch (error) {
        console.error('Error getting recommendations:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get recommendations',
            message: error.message
        });
    }
};

/**
 * 1. Explain Risk
 */
exports.explainRisk = async (req, res) => {
    try {
        const { riskType, contextData } = req.body;
        const explanation = await aiInsightsService.explainRisk(riskType, contextData || {});

        res.status(200).json({
            success: true,
            data: explanation
        });
    } catch (error) {
        console.error('Error explaining risk:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to explain risk'
        });
    }
};

/**
 * 1.5 Execute Risk Action
 */
exports.executeRiskAction = async (req, res) => {
    try {
        const { riskId, actionDetails } = req.body;
        const result = await aiInsightsService.executeRiskAction(riskId, actionDetails);
        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error executing risk action:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to execute risk action',
            message: error.message
        });
    }
};

/**
 * 2. Natural Language Query
 */
exports.querySystem = async (req, res) => {
    try {
        const { prompt, history, language } = req.body;
        if (!prompt) {
            return res.status(400).json({ success: false, error: 'Prompt is required' });
        }

        const response = await aiInsightsService.querySystem(prompt, history || [], language || 'en');

        res.status(200).json({
            success: true,
            data: response
        });
    } catch (error) {
        console.error('Error querying system:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process query'
        });
    }
};

/**
 * 3. Executive Summary
 */
exports.getExecutiveSummary = async (req, res) => {
    try {
        const summary = await aiInsightsService.getExecutiveSummary();

        res.status(200).json({
            success: true,
            data: summary
        });
    } catch (error) {
        console.error('Error getting summary:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get executive summary'
        });
    }
};

/**
 * GET /api/ai/inventory/low-stock
 */
exports.getLowStockInventory = async (req, res) => {
    try {
        const ragDataAccess = require('../services/ragDataAccess');
        const result = await ragDataAccess.getInventoryStatus({ lowStockOnly: true });

        if (!result.success) {
            throw new Error(result.error);
        }

        res.status(200).json({
            success: true,
            lowStockProducts: result.data.items.map(item => ({
                product: item.product_name,
                stock: item.current_stock,
                reorder_level: item.reorder_threshold,
                status: item.status
            }))
        });
    } catch (error) {
        console.error('Error getting low stock inventory:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch low stock inventory',
            message: error.message
        });
    }
};
