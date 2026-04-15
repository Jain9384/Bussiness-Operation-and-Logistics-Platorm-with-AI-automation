const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { SalesPrediction, Order, InventoryAsset } = models;
const { Op } = require('sequelize');

/**
 * ML Controller — Enterprise Prediction Pipeline
 * 
 * Endpoints:
 *   POST /api/ml/predict-delay   — Delay risk heuristic
 *   POST /api/ml/run             — Execute full ML prediction pipeline
 *   GET  /api/ml/predictions      — Fetch latest predictions
 */
const mlController = {

    /**
     * POST /api/ml/predict-delay
     * Heuristic delay prediction for a single order
     */
    async predictDelay(req, res) {
        try {
            const { supplierName, location, quantity } = req.body;

            let score = 0.2;
            if (location === 'Chennai') score += 0.3;
            if (location === 'Berkeley') score += 0.1;
            if (supplierName === 'ABC Cement') score += 0.4;
            if (supplierName === 'Tech Solutions') score -= 0.1;
            if (quantity > 100) score += 0.2;

            score = Math.max(0.05, Math.min(0.95, score));
            const prediction = score > 0.5 ? 1 : 0;

            res.json({
                success: true,
                data: {
                    prediction,
                    probability: score,
                    explanation: `Risk calculated based on location (${location}) and supplier (${supplierName}).`
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * POST /api/ml/run
     * Execute the full ML Sales Prediction Pipeline
     * 
     * Flow:
     * 1. Collect historical order data (last 30 days)
     * 2. Run ensemble forecast (exponential smoothing + linear trend + moving average)
     * 3. Persist results to sales_predictions table
     * 4. Return predictions
     */
    async runPredictionPipeline(req, res) {
        try {
            const { days = 7, type = 'sales' } = req.body || {};

            console.log(`[ML Pipeline] Starting prediction pipeline: type=${type}, days=${days}`);

            // Step 1: Collect historical data (last 30 days of orders)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const historicalOrders = await Order.findAll({
                where: {
                    created_at: { [Op.gte]: thirtyDaysAgo },
                    status: { [Op.notIn]: ['cancelled'] }
                },
                attributes: ['order_id', 'total_amount', 'created_at', 'status'],
                order: [['created_at', 'ASC']],
                raw: true
            });

            console.log(`[ML Pipeline] Historical data points: ${historicalOrders.length}`);

            if (historicalOrders.length < 3) {
                return res.json({
                    success: true,
                    data: {
                        predictions: [],
                        message: 'Insufficient historical data for prediction (need at least 3 data points).',
                        historical_count: historicalOrders.length
                    }
                });
            }

            // Step 2: Group by date and calculate daily totals
            const dailyData = {};
            historicalOrders.forEach(order => {
                const dateStr = new Date(order.created_at).toISOString().split('T')[0];
                if (!dailyData[dateStr]) {
                    dailyData[dateStr] = { date: dateStr, quantity: 0, revenue: 0, order_count: 0 };
                }
                dailyData[dateStr].quantity += 1;
                dailyData[dateStr].revenue += parseFloat(order.total_amount || 0);
                dailyData[dateStr].order_count += 1;
            });

            const timeSeries = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));

            // Step 3: Run ensemble forecast
            const values = timeSeries.map(d => d.quantity);
            const n = values.length;

            // Simple Exponential Smoothing
            const alpha = 0.3;
            let level = values[0];
            for (let i = 1; i < n; i++) {
                level = alpha * values[i] + (1 - alpha) * level;
            }
            const esForecasts = new Array(days).fill(Math.max(0, level));

            // Linear Trend
            const xMean = (n - 1) / 2;
            const yMean = values.reduce((a, b) => a + b, 0) / n;
            let num = 0, den = 0;
            for (let i = 0; i < n; i++) {
                num += (i - xMean) * (values[i] - yMean);
                den += Math.pow(i - xMean, 2);
            }
            const slope = den === 0 ? 0 : num / den;
            const intercept = yMean - slope * xMean;
            const ltForecasts = [];
            for (let h = 1; h <= days; h++) {
                ltForecasts.push(Math.max(0, slope * (n + h - 1) + intercept));
            }

            // Moving Average
            const window = Math.min(7, n);
            const recent = values.slice(-window);
            const ma = recent.reduce((a, b) => a + b, 0) / window;
            const maForecasts = new Array(days).fill(Math.max(0, ma));

            // Ensemble (weighted average)
            const predictions = [];
            const today = new Date();

            for (let i = 0; i < days; i++) {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + i + 1);

                const ensembleValue = (
                    esForecasts[i] * 0.4 +
                    ltForecasts[i] * 0.3 +
                    maForecasts[i] * 0.3
                );

                // Calculate confidence based on data quality
                const dataQuality = Math.min(100, (n / 30) * 100);
                const cv = yMean === 0 ? 100 : (Math.sqrt(values.reduce((s, v) => s + Math.pow(v - yMean, 2), 0) / n) / yMean) * 100;
                const consistency = Math.max(0, 100 - cv);
                const confidence = parseFloat((dataQuality * 0.4 + consistency * 0.3 + 70 * 0.3).toFixed(2));

                predictions.push({
                    target_date: targetDate.toISOString().split('T')[0],
                    predicted_quantity: parseFloat(ensembleValue.toFixed(2)),
                    confidence_score: confidence,
                    prediction_method: 'ensemble',
                    data_window_days: n
                });
            }

            // Step 4: Persist to sales_predictions table
            let savedCount = 0;
            for (const pred of predictions) {
                try {
                    await SalesPrediction.upsert({
                        prediction_type: type,
                        target_date: pred.target_date,
                        predicted_quantity: pred.predicted_quantity,
                        confidence_score: pred.confidence_score,
                        prediction_method: pred.prediction_method,
                        data_window_days: pred.data_window_days,
                        is_advisory: true,
                        metadata: {
                            algorithm_outputs: {
                                exponential_smoothing: esForecasts[0],
                                linear_trend: ltForecasts[0],
                                moving_average: maForecasts[0]
                            },
                            historical_count: n,
                            run_at: new Date().toISOString()
                        }
                    });
                    savedCount++;
                } catch (saveErr) {
                    console.error(`[ML Pipeline] Failed to save prediction for ${pred.target_date}:`, saveErr.message);
                }
            }

            console.log(`[ML Pipeline] ✅ Pipeline complete. ${savedCount}/${predictions.length} predictions saved.`);

            res.json({
                success: true,
                data: {
                    predictions,
                    summary: {
                        total_predictions: predictions.length,
                        saved_to_db: savedCount,
                        historical_data_points: n,
                        avg_predicted_quantity: parseFloat((predictions.reduce((s, p) => s + p.predicted_quantity, 0) / predictions.length).toFixed(2)),
                        avg_confidence: parseFloat((predictions.reduce((s, p) => s + p.confidence_score, 0) / predictions.length).toFixed(2)),
                        method: 'ensemble (exponential_smoothing + linear_trend + moving_average)'
                    }
                }
            });

        } catch (error) {
            console.error('[ML Pipeline] ❌ Pipeline error:', error);
            logger.error('ML Pipeline error:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/ml/predictions
     * Fetch latest predictions from DB
     */
    async getPredictions(req, res) {
        try {
            const { type = 'sales', limit = 10 } = req.query;

            const predictions = await SalesPrediction.findAll({
                where: { prediction_type: type },
                order: [['created_at', 'DESC']],
                limit: parseInt(limit),
                raw: true
            });

            if (predictions.length === 0) {
                return res.json({
                    success: true,
                    data: {
                        predictions: [],
                        message: 'No prediction data available. Run POST /api/ml/run to generate predictions.',
                        confidence: 'NONE'
                    }
                });
            }

            res.json({
                success: true,
                data: {
                    predictions,
                    count: predictions.length,
                    confidence: 'HIGH'
                }
            });

        } catch (error) {
            logger.error('Predictions fetch error:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};

module.exports = mlController;
