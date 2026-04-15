const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { Order, InventoryAsset, Risk, PredictionModel, PredictionCache } = models;
const { Op } = require('sequelize');

/**
 * Enterprise Analytics Service
 */
class AnalyticsService {
    async calculateGlobalKPIs() {
        try {
            const [orders, inventory, risks] = await Promise.all([
                Order.count(),
                InventoryAsset.aggregate('current_stock', 'SUM'),
                Risk.count({ where: { status: 'Active' } })
            ]);

            return {
                orders,
                inventory: inventory || 0,
                risks
            };
        } catch (error) {
            logger.error('Analytics: Global KPI calculation failed:', error);
            throw error;
        }
    }

    async getForecastAccuracy() {
        // Integrate with Prediction module models
        const predictions = await PredictionCache.findAll({ limit: 10, order: [['created_at', 'DESC']] });
        return predictions;
    }
}

module.exports = new AnalyticsService();
