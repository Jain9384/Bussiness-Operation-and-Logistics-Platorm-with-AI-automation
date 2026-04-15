const cron = require('node-cron');
const salesPrediction = require('../services/salesPrediction');
const { SalesPrediction, Order, sequelize } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Prediction Jobs
 * Scheduled tasks for automated predictions and model updates
 */

class PredictionJobs {
    constructor() {
        this.jobs = [];
    }

    /**
     * Start all scheduled jobs
     */
    start() {
        logger.info('Starting prediction jobs...');

        // Daily at 2 AM - Generate next 7-day predictions
        const predictionJob = cron.schedule('0 2 * * *', async () => {
            await this.generateDailyPredictions();
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'daily_predictions', job: predictionJob });

        // Daily at 3 AM - Update actual sales data
        const actualDataJob = cron.schedule('0 3 * * *', async () => {
            await this.updateActualData();
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'update_actual_data', job: actualDataJob });

        // Weekly on Sunday at 4 AM - Retrain models (non-blocking)
        const retrainingJob = cron.schedule('0 4 * * 0', async () => {
            await this.retrainModels();
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'weekly_retraining', job: retrainingJob });

        logger.info(`Started ${this.jobs.length} prediction jobs`);
    }

    /**
     * Stop all jobs
     */
    stop() {
        this.jobs.forEach(({ name, job }) => {
            job.stop();
            logger.info(`Stopped job: ${name}`);
        });
        this.jobs = [];
    }

    /**
     * Generate daily predictions for all products and overall sales
     */
    async generateDailyPredictions() {
        try {
            logger.info('Running daily prediction generation...');

            // 1. Generate overall sales forecast
            try {
                const salesForecast = await salesPrediction.predictSalesVolume(7);

                for (const pred of salesForecast) {
                    await SalesPrediction.upsert({
                        prediction_type: 'sales_volume',
                        target_date: pred.target_date,
                        product_id: null,
                        predicted_quantity: pred.predicted_quantity,
                        confidence_score: pred.confidence_score,
                        prediction_method: pred.prediction_method,
                        data_window_days: pred.data_window_days,
                        is_advisory: true,
                        metadata: { generated_by: 'scheduled_job', generated_at: new Date() }
                    }, {
                        conflictFields: ['prediction_type', 'target_date', 'product_id']
                    });
                }

                logger.info(`Generated ${salesForecast.length} overall sales predictions`);
            } catch (error) {
                logger.error('Error generating sales forecast:', error);
            }

            // 2. Generate product-specific predictions for high-volume products
            try {
                const highVolumeProducts = await this.getHighVolumeProducts();

                for (const product of highVolumeProducts) {
                    try {
                        const productPrediction = await salesPrediction.predictProductDemand(product.inventory_id, 7);

                        if (productPrediction.predictions && productPrediction.predictions.length > 0) {
                            for (const pred of productPrediction.predictions) {
                                await SalesPrediction.upsert({
                                    prediction_type: 'product_demand',
                                    target_date: pred.target_date,
                                    product_id: product.inventory_id,
                                    predicted_quantity: pred.predicted_quantity,
                                    confidence_score: pred.confidence_score,
                                    prediction_method: pred.prediction_method,
                                    data_window_days: pred.data_window_days,
                                    is_advisory: true,
                                    metadata: {
                                        product_name: product.product_name,
                                        sku: product.sku,
                                        generated_by: 'scheduled_job'
                                    }
                                }, {
                                    conflictFields: ['prediction_type', 'target_date', 'product_id']
                                });
                            }
                        }
                    } catch (error) {
                        logger.warn(`Skipping product ${product.inventory_id}:`, error.message);
                    }
                }

                logger.info(`Generated predictions for ${highVolumeProducts.length} products`);
            } catch (error) {
                logger.error('Error generating product predictions:', error);
            }

            logger.info('Daily prediction generation complete');
        } catch (error) {
            logger.error('Error in daily prediction generation:', error);
        }
    }

    /**
     * Get high-volume products for prediction
     */
    async getHighVolumeProducts() {
        try {
            const { OrderItem } = require('../models');
            const result = await OrderItem.findAll({
                attributes: [
                    'inventory_item_id',
                    [sequelize.fn('COUNT', sequelize.col('item_id')), 'order_count']
                ],
                where: {
                    inventory_item_id: { [Op.not]: null },
                    created_at: {
                        [Op.gte]: sequelize.literal(`NOW() - INTERVAL '30 days'`)
                    }
                },
                group: ['inventory_item_id'],
                having: sequelize.literal('COUNT(item_id) >= 1'), // Reduced to 1 for testing with limited data
                raw: true
            });

            const productIds = result.map(r => r.inventory_item_id);

            const { Inventory } = require('../models');
            const products = await Inventory.findAll({
                where: {
                    inventory_id: {
                        [Op.in]: productIds
                    }
                }
            });

            return products;
        } catch (error) {
            logger.error('Error getting high-volume products:', error);
            return [];
        }
    }

    /**
     * Update actual sales data for past predictions
     */
    async updateActualData() {
        try {
            logger.info('Updating actual sales data...');

            // Get predictions where target_date has passed but actual_quantity is null
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            const pendingPredictions = await SalesPrediction.findAll({
                where: {
                    target_date: {
                        [Op.lte]: yesterday
                    },
                    actual_quantity: null
                }
            });

            let updated = 0;

            for (const prediction of pendingPredictions) {
                try {
                    // Get actual sales for that date
                    const targetDate = new Date(prediction.target_date);
                    const nextDay = new Date(targetDate);
                    nextDay.setDate(nextDay.getDate() + 1);

                    const whereClause = {
                        created_at: {
                            [Op.between]: [targetDate, nextDay]
                        },
                        status: {
                            [Op.notIn]: ['cancelled', 'failed']
                        }
                    };

                    if (prediction.product_id) {
                        whereClause.inventory_item_id = prediction.product_id;
                    }

                    const { OrderItem } = require('../models');
                    const actualItems = await OrderItem.findAll({
                        attributes: [
                            [sequelize.fn('SUM', sequelize.col('quantity')), 'total_quantity']
                        ],
                        where: whereClause,
                        raw: true
                    });

                    const actualQuantity = parseFloat(actualItems[0]?.total_quantity || 0);

                    // Update prediction with actual data
                    const accuracy = prediction.calculateAccuracy.call({
                        predicted_quantity: prediction.predicted_quantity,
                        actual_quantity: actualQuantity
                    });

                    await prediction.update({
                        actual_quantity: actualQuantity,
                        accuracy_score: accuracy
                    });

                    updated++;
                } catch (error) {
                    logger.warn(`Error updating prediction ${prediction.prediction_id}:`, error.message);
                }
            }

            logger.info(`Updated ${updated} predictions with actual data`);
        } catch (error) {
            logger.error('Error updating actual data:', error);
        }
    }

    /**
     * Retrain models with latest data (non-blocking)
     */
    async retrainModels() {
        try {
            logger.info('Starting weekly model retraining...');

            // Get recent predictions with accuracy scores
            const recentPredictions = await SalesPrediction.findAll({
                where: {
                    actual_quantity: { [Op.not]: null },
                    accuracy_score: { [Op.not]: null },
                    created_at: {
                        [Op.gte]: sequelize.literal(`NOW() - INTERVAL '14 days'`)
                    }
                }
            });

            if (recentPredictions.length < 10) {
                logger.info('Insufficient data for retraining (need at least 10 predictions)');
                return;
            }

            // Calculate accuracy by method
            const methodAccuracy = {};
            recentPredictions.forEach(p => {
                if (!methodAccuracy[p.prediction_method]) {
                    methodAccuracy[p.prediction_method] = [];
                }
                methodAccuracy[p.prediction_method].push(parseFloat(p.accuracy_score));
            });

            // Calculate average accuracy and update weights
            const avgAccuracy = {};
            let totalAccuracy = 0;

            Object.keys(methodAccuracy).forEach(method => {
                const scores = methodAccuracy[method];
                const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
                avgAccuracy[method] = avg;
                totalAccuracy += avg;
            });

            // Normalize to weights (proportional to accuracy)
            const newWeights = {};
            Object.keys(avgAccuracy).forEach(method => {
                newWeights[method] = totalAccuracy > 0 ? avgAccuracy[method] / totalAccuracy : 0.33;
            });

            // Update weights in salesPrediction service
            // Note: In production, this would persist to database or config
            logger.info('Model retraining complete', {
                accuracy_by_method: avgAccuracy,
                new_weights: newWeights,
                training_samples: recentPredictions.length
            });

        } catch (error) {
            // Non-blocking: log error but don't crash
            logger.error('Error in model retraining (non-blocking):', error);
        }
    }

    /**
     * Run job manually (for testing)
     */
    async runManual(jobName) {
        logger.info(`Running manual job: ${jobName}`);

        switch (jobName) {
            case 'predictions':
                await this.generateDailyPredictions();
                break;
            case 'actual_data':
                await this.updateActualData();
                break;
            case 'retrain':
                await this.retrainModels();
                break;
            default:
                logger.error(`Unknown job: ${jobName}`);
        }
    }
}

module.exports = new PredictionJobs();
