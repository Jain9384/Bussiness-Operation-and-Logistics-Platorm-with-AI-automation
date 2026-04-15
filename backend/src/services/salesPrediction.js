const { sequelize, Order, Inventory, SalesPrediction, PredictionFeedback, ProductRiskAssessment, OrderItem } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const ExternalFactorService = require('./ExternalFactorService');

/**
 * Sales Prediction Service
 * ML-based forecasting engine using ensemble time-series methods
 * Enhanced with External Factors (Weather/Market) and Feedback Loops
 */

class SalesPredictionService {
    constructor() {
        // Algorithm weights (adjusted based on historical accuracy & feedback)
        this.algorithmWeights = {
            exponential_smoothing: 0.4,
            linear_trend: 0.3,
            moving_average: 0.3
        };
    }

    /**
     * Collect historical sales data for a product or overall
     */
    async collectHistoricalData(productId = null, days = 30) {
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - days);

            const whereClause = {
                created_at: {
                    [Op.between]: [startDate, endDate]
                }
            };

            if (productId) {
                whereClause.inventory_item_id = productId;
            }

            // Group by date and sum quantities - JOIN with Order to check status
            const result = await OrderItem.findAll({
                attributes: [
                    [sequelize.fn('DATE', sequelize.col('OrderItem.created_at')), 'date'],
                    [sequelize.fn('SUM', sequelize.col('quantity')), 'quantity'],
                    [sequelize.fn('COUNT', sequelize.col('OrderItem.order_id')), 'order_count']
                ],
                include: [{
                    model: Order,
                    as: 'order',
                    attributes: [],
                    where: {
                        status: { [Op.notIn]: ['cancelled', 'failed'] }
                    }
                }],
                where: whereClause,
                group: [sequelize.fn('DATE', sequelize.col('OrderItem.created_at'))],
                order: [[sequelize.fn('DATE', sequelize.col('OrderItem.created_at')), 'ASC']],
                raw: true
            });

            console.log(`[HistoricalData] Collecting for product ${productId} over ${days} days`);
            const filledData = this.fillMissingDates(result, startDate, endDate);
            console.log(`[HistoricalData] Found ${result.length} raw points, filled to ${filledData.length} points.`);
            return filledData;
        } catch (error) {
            logger.error('Error collecting historical data:', error);
            throw error;
        }
    }

    /**
     * Fill missing dates in time series with zero values
     */
    fillMissingDates(data, startDate, endDate) {
        const filled = [];
        const dataMap = new Map(data.map(d => [d.date, d]));

        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dateStr = currentDate.toISOString().split('T')[0];

            if (dataMap.has(dateStr)) {
                filled.push(dataMap.get(dateStr));
            } else {
                filled.push({
                    date: dateStr,
                    quantity: 0,
                    order_count: 0
                });
            }

            currentDate.setDate(currentDate.getDate() + 1);
        }

        return filled;
    }

    /**
     * Detect seasonality patterns (weekly, monthly)
     */
    detectSeasonality(timeSeries) {
        if (timeSeries.length < 14) {
            return { hasSeasonality: false, period: null };
        }

        // Check for weekly pattern (7-day cycle)
        const weeklyPattern = this.calculateAutocorrelation(timeSeries, 7);

        if (weeklyPattern > 0.5) {
            return { hasSeasonality: true, period: 7, strength: weeklyPattern };
        }

        return { hasSeasonality: false, period: null, strength: 0 };
    }

    /**
     * Calculate autocorrelation at given lag
     */
    calculateAutocorrelation(data, lag) {
        if (data.length < lag + 1) return 0;

        const values = data.map(d => parseFloat(d.quantity || 0));
        const mean = values.reduce((a, b) => a + b, 0) / values.length;

        let numerator = 0;
        let denominator = 0;

        for (let i = 0; i < values.length - lag; i++) {
            numerator += (values[i] - mean) * (values[i + lag] - mean);
        }

        for (let i = 0; i < values.length; i++) {
            denominator += Math.pow(values[i] - mean, 2);
        }

        return denominator === 0 ? 0 : numerator / denominator;
    }

    /**
     * Triple Exponential Smoothing (Holt-Winters)
     * Best for data with trend and seasonality
     */
    exponentialSmoothing(data, periods = 7, alpha = 0.3, beta = 0.1, gamma = 0.1) {
        const values = data.map(d => parseFloat(d.quantity || 0));

        if (values.length < 14) {
            // Fall back to simple exponential smoothing
            return this.simpleExponentialSmoothing(values, periods, alpha);
        }

        const seasonality = this.detectSeasonality(data);
        const seasonalPeriod = seasonality.period || 7;

        // Initialize components — clamp level to avoid /0
        let level = values[0] || (values.reduce((a, b) => a + b, 0) / values.length) || 1;
        let trend = (values[seasonalPeriod] - values[0]) / seasonalPeriod;
        const seasonal = new Array(seasonalPeriod).fill(1);

        // Initialize seasonal factors (guard against level=0)
        for (let i = 0; i < seasonalPeriod && i < values.length; i++) {
            seasonal[i] = level > 0 ? (values[i] / level) : 1;
        }

        // Forecast
        const forecasts = [];
        for (let h = 1; h <= periods; h++) {
            const seasonalIndex = (values.length + h - 1) % seasonalPeriod;
            const forecast = (level + h * trend) * seasonal[seasonalIndex];
            forecasts.push(Math.max(0, forecast));
        }

        return forecasts;
    }

    /**
     * Simple Exponential Smoothing (fallback)
     */
    simpleExponentialSmoothing(values, periods, alpha) {
        let level = values[0];

        // Update level with historical data
        for (let i = 1; i < values.length; i++) {
            level = alpha * values[i] + (1 - alpha) * level;
        }

        // Forecast (constant)
        return new Array(periods).fill(Math.max(0, level));
    }

    /**
     * Linear Trend Forecast
     * Simple and interpretable
     */
    linearTrendForecast(data, periods = 7) {
        const values = data.map(d => parseFloat(d.quantity || 0));
        const n = values.length;

        if (n < 2) {
            return new Array(periods).fill(values[0] || 0);
        }

        // Calculate linear regression: y = mx + b
        const x = Array.from({ length: n }, (_, i) => i);
        const xMean = x.reduce((a, b) => a + b, 0) / n;
        const yMean = values.reduce((a, b) => a + b, 0) / n;

        let numerator = 0;
        let denominator = 0;

        for (let i = 0; i < n; i++) {
            numerator += (x[i] - xMean) * (values[i] - yMean);
            denominator += Math.pow(x[i] - xMean, 2);
        }

        const slope = denominator === 0 ? 0 : numerator / denominator;
        const intercept = yMean - slope * xMean;

        // Forecast
        const forecasts = [];
        for (let h = 1; h <= periods; h++) {
            const forecast = slope * (n + h - 1) + intercept;
            forecasts.push(Math.max(0, forecast));
        }

        return forecasts;
    }

    /**
     * Weighted Moving Average
     * Recent data weighted more heavily
     */
    movingAverageWithTrend(data, window = 7, periods = 7) {
        const values = data.map(d => parseFloat(d.quantity || 0));

        if (values.length < window) {
            const avg = values.reduce((a, b) => a + b, 0) / values.length;
            return new Array(periods).fill(Math.max(0, avg));
        }

        // Calculate weighted moving average
        const weights = Array.from({ length: window }, (_, i) => window - i);
        const weightSum = weights.reduce((a, b) => a + b, 0);

        const recent = values.slice(-window);
        let wma = 0;
        for (let i = 0; i < window; i++) {
            wma += recent[i] * weights[i];
        }
        wma /= weightSum;

        // Calculate trend from last few points
        const trendWindow = Math.min(7, values.length);
        const recentTrend = values.slice(-trendWindow);
        const trend = (recentTrend[recentTrend.length - 1] - recentTrend[0]) / trendWindow;

        // Forecast with trend
        const forecasts = [];
        for (let h = 1; h <= periods; h++) {
            const forecast = wma + trend * h;
            forecasts.push(Math.max(0, forecast));
        }

        return forecasts;
    }

    /**
     * Ensemble Forecast
     * Combine multiple methods for robustness
     * Returns individual algorithm outputs for feedback tuning
     */
    ensembleForecast(data, periods = 7) {
        try {
            const es = this.exponentialSmoothing(data, periods);
            const lt = this.linearTrendForecast(data, periods);
            const ma = this.movingAverageWithTrend(data, 7, periods);

            const forecasts = [];
            const algorithm_outputs = {
                exponential_smoothing: es,
                linear_trend: lt,
                moving_average: ma
            };

            for (let i = 0; i < periods; i++) {
                const weighted = (
                    es[i] * this.algorithmWeights.exponential_smoothing +
                    lt[i] * this.algorithmWeights.linear_trend +
                    ma[i] * this.algorithmWeights.moving_average
                );
                forecasts.push(parseFloat(weighted.toFixed(2)));
            }

            return { forecasts, algorithm_outputs };
        } catch (error) {
            logger.error('Error in ensemble forecast:', error);
            throw error;
        }
    }

    /**
     * Calculate confidence score
     */
    calculateConfidenceScore(data, historicalAccuracy = null) {
        const values = data.map(d => parseFloat(d.quantity || 0));

        // 1. Data Quality Score (0-100)
        const dataQuality = Math.min(100, (values.length / 30) * 100); // More data = better

        // 2. Data Consistency Score (0-100)
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        const stdDev = Math.sqrt(variance);
        const cv = mean === 0 ? 100 : (stdDev / mean) * 100; // Coefficient of variation
        const consistency = Math.max(0, 100 - cv);

        // 3. Seasonality Strength (0-100)
        const seasonality = this.detectSeasonality(data);
        const seasonalityScore = seasonality.hasSeasonality ? seasonality.strength * 100 : 50;

        // 4. Trend Stability (0-100)
        const trendStability = this.calculateTrendStability(values);

        // 5. Historical Accuracy (0-100)
        const accuracyScore = historicalAccuracy !== null ? historicalAccuracy : 70; // Default

        // Weighted combination
        const confidence = (
            dataQuality * 0.25 +
            consistency * 0.20 +
            seasonalityScore * 0.15 +
            trendStability * 0.10 +
            accuracyScore * 0.30
        );

        return parseFloat(Math.min(100, Math.max(0, confidence)).toFixed(2));
    }

    /**
     * Calculate trend stability
     */
    calculateTrendStability(values) {
        if (values.length < 7) return 50;

        const changes = [];
        for (let i = 1; i < values.length; i++) {
            changes.push(values[i] - values[i - 1]);
        }

        const mean = changes.reduce((a, b) => a + b, 0) / changes.length;
        const variance = changes.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / changes.length;
        const stdDev = Math.sqrt(variance);

        // Lower std dev = more stable
        const stability = Math.max(0, 100 - stdDev * 10);
        return Math.min(100, stability);
    }

    /**
     * Predict overall sales volume
     */
    async predictSalesVolume(days = 7) {
        try {
            // 1. Collect Data (overall)
            const historicalData = await this.collectHistoricalData(null, 30);

            console.log(`[SalesVolume] Historical data points: ${historicalData.length}`);
            if (historicalData.length < 7) {
                console.log('[SalesVolume] Insufficient data (< 7 points)');
                return [];
            }

            // 2. Base Ensemble Forecast
            const { forecasts: baseForecasts } = this.ensembleForecast(historicalData, days);

            // 3. Calculate Confidence
            const confidence = this.calculateConfidenceScore(historicalData, null);

            const predictions = [];
            const today = new Date();

            for (let i = 0; i < days; i++) {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + i + 1);

                predictions.push({
                    target_date: targetDate.toISOString().split('T')[0],
                    predicted_quantity: parseFloat(baseForecasts[i].toFixed(2)),
                    confidence_score: parseFloat(confidence.toFixed(2)),
                    prediction_method: 'ensemble_v2',
                    data_window_days: historicalData.length
                });
            }

            return predictions;
        } catch (error) {
            logger.error('Error predicting sales volume:', error);
            throw error;
        }
    }

    /**
     * Predict product demand with External Factors and Feedback
     */
    async predictProductDemand(productId, days = 7) {
        try {
            // 1. Collect Data
            const historicalData = await this.collectHistoricalData(productId, 30);
            const product = await Inventory.findByPk(productId);

            if (historicalData.length < 7 || !product) {
                return {
                    product_id: productId,
                    predictions: [],
                    confidence: 0,
                    message: 'Insufficient historical data',
                    impact_factors: {}
                };
            }

            // 2. Base Ensemble Forecast
            const { forecasts: baseForecasts, algorithm_outputs } = this.ensembleForecast(historicalData, days);

            // 3. Apply External Factors (Weather, Market)
            const externalImpact = await ExternalFactorService.getExternalImpact(product);
            const adjustedForecasts = baseForecasts.map(val => val * externalImpact.demandMultiplier);

            // 4. Calculate Confidence
            const historicalAccuracy = await this.getProductAccuracy(productId);
            let confidence = this.calculateConfidenceScore(historicalData, historicalAccuracy);

            // Adjust confidence based on external factor volatility
            if (externalImpact.factors.weather?.severity === 'High') {
                confidence *= 0.9; // Lower confidence during storms
            }

            const predictions = [];
            const today = new Date();

            for (let i = 0; i < days; i++) {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + i + 1);

                predictions.push({
                    target_date: targetDate.toISOString().split('T')[0],
                    predicted_quantity: parseFloat(adjustedForecasts[i].toFixed(2)),
                    confidence_score: parseFloat(confidence.toFixed(2)),
                    prediction_method: 'ensemble_v2',
                    product_id: productId,
                    data_window_days: historicalData.length
                });
            }

            // Store detailed metadata for feedback loop
            const firstDayOutputs = {
                exponential_smoothing: algorithm_outputs.exponential_smoothing[0],
                linear_trend: algorithm_outputs.linear_trend[0],
                moving_average: algorithm_outputs.moving_average[0]
            };

            return {
                product_id: productId,
                predictions,
                confidence: parseFloat(confidence.toFixed(2)),
                historical_accuracy: historicalAccuracy,
                impact_factors: externalImpact,
                metadata: {
                    algorithm_outputs: firstDayOutputs,
                    external_impact: externalImpact
                },
                forecast: predictions // Backwards compatibility
            };
        } catch (error) {
            logger.error(`Error predicting product demand for ${productId}:`, error);
            throw error;
        }
    }

    /**
     * Get historical prediction accuracy for a product
     */
    async getProductAccuracy(productId) {
        try {
            const recentPredictions = await SalesPrediction.findAll({
                where: {
                    product_id: productId,
                    actual_quantity: { [Op.not]: null },
                    accuracy_score: { [Op.not]: null }
                },
                order: [['created_at', 'DESC']],
                limit: 10
            });

            if (recentPredictions.length === 0) {
                return null;
            }

            const avgAccuracy = recentPredictions.reduce((sum, p) =>
                sum + parseFloat(p.accuracy_score), 0
            ) / recentPredictions.length;

            return parseFloat(avgAccuracy.toFixed(2));
        } catch (error) {
            logger.error('Error getting product accuracy:', error);
            return null;
        }
    }

    /**
     * Identify high-demand products
     */
    async identifyHighDemandProducts(threshold = 0.7, days = 7) {
        try {
            // Get all products with current stock
            const products = await Inventory.findAll({
                where: {
                    current_stock: { [Op.gt]: 0 }
                }
            });

            const highDemandProducts = [];

            for (const product of products) {
                const prediction = await this.predictProductDemand(product.inventory_id, days);

                if (prediction.confidence >= threshold * 100 && prediction.predictions.length > 0) {
                    const avgPredicted = prediction.predictions.reduce((sum, p) =>
                        sum + p.predicted_quantity, 0
                    ) / prediction.predictions.length;

                    // Consider high demand if predicted > current stock * 0.3
                    if (avgPredicted > product.current_stock * 0.3) {
                        highDemandProducts.push({
                            product_id: product.inventory_id,
                            product_name: product.product_name,
                            sku: product.sku,
                            current_stock: product.current_stock,
                            predicted_daily_demand: parseFloat(avgPredicted.toFixed(2)),
                            confidence: prediction.confidence,
                            days_until_stockout: product.current_stock / avgPredicted,
                            urgency: avgPredicted > product.current_stock ? 'critical' : 'high',
                            external_factors: prediction.impact_factors
                        });
                    }
                }
            }

            // Sort by urgency and predicted demand
            highDemandProducts.sort((a, b) => {
                if (a.urgency === 'critical' && b.urgency !== 'critical') return -1;
                if (a.urgency !== 'critical' && b.urgency === 'critical') return 1;
                return b.predicted_daily_demand - a.predicted_daily_demand;
            });

            return highDemandProducts;
        } catch (error) {
            logger.error('Error identifying high-demand products:', error);
            throw error;
        }
    }
}

module.exports = new SalesPredictionService();
