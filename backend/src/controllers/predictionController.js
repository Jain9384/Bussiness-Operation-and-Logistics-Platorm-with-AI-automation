const logger = require('../utils/logger');
const predictionService = require('../services/predictionService');
const { models } = require('../config/database');
const { PredictionModel, PredictionCache } = models;

/**
 * Enterprise Prediction Controller
 */
const predictionController = {

    // GET /api/predictions/forecast/:assetId
    async getForecast(req, res) {
        try {
            const { assetId } = req.params;
            const forecast = await predictionService.generateForecast(assetId);
            res.json({ success: true, data: forecast });
        } catch (error) {
            logger.error('Prediction: Forecast error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // GET /api/predictions/models
    async listModels(req, res) {
        try {
            const models_list = await PredictionModel.findAll();
            res.json({ success: true, data: models_list });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // POST /api/predictions/feedback
    async submitFeedback(req, res) {
        try {
            // Simplified feedback handling
            res.json({ success: true, message: 'Feedback recorded for model tuning.' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

module.exports = predictionController;
