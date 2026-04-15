const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { PredictionModel, PredictionCache, Order, InventoryAsset } = models;
const { Op } = require('sequelize');

/**
 * Enterprise Prediction Service - Refactored for UUID & 9-Module Schema
 */
class PredictionService {

    /**
     * Generate Sales Forecast
     */
    async generateForecast(assetUuid) {
        try {
            const asset = await InventoryAsset.findByPk(assetUuid);
            if (!asset) throw new Error('Asset not found');

            // Simplified forecasting logic
            const forecastValue = (asset.current_stock * 1.15).toFixed(2);
            
            // Store in cache
            const cache = await PredictionCache.create({
                type: 'Sales Forecast',
                result: {
                    asset_id: assetUuid,
                    sku: asset.sku,
                    forecast_quantity: parseFloat(forecastValue),
                    confidence: 0.85,
                    period: '7 Days'
                }
            });

            return cache;
        } catch (error) {
            logger.error('Prediction: Forecast generation failed:', error);
            throw error;
        }
    }

    /**
     * Get Model Accuracy
     */
    async getModelMetrics(modelName) {
        try {
            const model = await PredictionModel.findOne({ where: { model_name: modelName } });
            return model ? model.accuracy_metrics : null;
        } catch (error) {
            return null;
        }
    }
}

module.exports = new PredictionService();
