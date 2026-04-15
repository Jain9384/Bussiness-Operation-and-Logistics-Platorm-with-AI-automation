const cron = require('node-cron');
const productRiskService = require('../services/productRiskService');
const logger = require('../utils/logger');

/**
 * Product Risk Assessment Background Jobs
 * Automated risk monitoring and threshold optimization
 */

class ProductRiskJobs {
    constructor() {
        this.jobs = [];
    }

    /**
     * Start all scheduled jobs
     */
    startAll() {
        logger.info('Starting product risk assessment jobs...');

        // Job 1: Assess all products every hour
        const hourlyAssessment = cron.schedule('0 * * * *', async () => {
            logger.info('Running hourly product risk assessment...');
            try {
                const results = await productRiskService.assessAllProducts();
                logger.info('Hourly assessment completed:', results);

                // Log critical risks
                if (results.critical > 0) {
                    logger.warn(`⚠️  ${results.critical} products in CRITICAL risk state`);
                }
            } catch (error) {
                logger.error('Hourly assessment failed:', error);
            }
        }, {
            scheduled: true,
            timezone: "Asia/Kolkata"
        });

        this.jobs.push({
            name: 'hourly_risk_assessment',
            schedule: '0 * * * *',
            cron: hourlyAssessment
        });

        // Job 2: Optimize ML thresholds daily at 2 AM
        const dailyOptimization = cron.schedule('0 2 * * *', async () => {
            logger.info('Running daily ML threshold optimization...');
            try {
                await this.optimizeAllThresholds();
                logger.info('Threshold optimization completed');
            } catch (error) {
                logger.error('Threshold optimization failed:', error);
            }
        }, {
            scheduled: true,
            timezone: "Asia/Kolkata"
        });

        this.jobs.push({
            name: 'daily_threshold_optimization',
            schedule: '0 2 * * *',
            cron: dailyOptimization
        });

        // Job 3: Cleanup old assessments weekly (Sunday at 3 AM)
        const weeklyCleanup = cron.schedule('0 3 * * 0', async () => {
            logger.info('Running weekly risk assessment cleanup...');
            try {
                await this.cleanupOldAssessments(90); // Keep 90 days
                logger.info('Cleanup completed');
            } catch (error) {
                logger.error('Cleanup failed:', error);
            }
        }, {
            scheduled: true,
            timezone: "Asia/Kolkata"
        });

        this.jobs.push({
            name: 'weekly_cleanup',
            schedule: '0 3 * * 0',
            cron: weeklyCleanup
        });

        logger.info(`✅ Started ${this.jobs.length} product risk assessment jobs`);
        this.jobs.forEach(job => {
            logger.info(`  - ${job.name}: ${job.schedule}`);
        });
    }

    /**
     * Stop all scheduled jobs
     */
    stopAll() {
        logger.info('Stopping product risk assessment jobs...');
        this.jobs.forEach(job => {
            job.cron.stop();
            logger.info(`  - Stopped: ${job.name}`);
        });
        this.jobs = [];
    }

    /**
     * Optimize ML thresholds for all products
     */
    async optimizeAllThresholds() {
        const { Inventory, ProductRiskAssessment } = require('../config/database');
        const { Op } = require('sequelize');

        try {
            // Get products with recent assessments
            const products = await Inventory.findAll({
                where: {
                    status: {
                        [Op.ne]: 'discontinued'
                    }
                }
            });

            let optimized = 0;
            let skipped = 0;

            for (const product of products) {
                try {
                    // Get historical assessments
                    const assessments = await ProductRiskAssessment.findAll({
                        where: {
                            product_id: product.inventory_id
                        },
                        order: [['assessed_at', 'DESC']],
                        limit: 30 // Last 30 assessments
                    });

                    if (assessments.length < 7) {
                        skipped++;
                        continue; // Need at least 7 days of data
                    }

                    // Calculate average stock risk
                    const avgStockRisk = assessments.reduce((sum, a) => sum + parseFloat(a.stock_risk_score), 0) / assessments.length;

                    // If consistently high stock risk, suggest threshold adjustment
                    if (avgStockRisk > 6.0) {
                        const latestAssessment = assessments[0];
                        const optimalMinStock = latestAssessment.ai_prediction?.optimal_thresholds?.min_stock;

                        if (optimalMinStock && optimalMinStock > product.min_stock) {
                            // Update min_stock if confidence is high
                            const confidence = latestAssessment.ai_prediction?.optimal_thresholds?.confidence || 0;

                            if (confidence >= 0.85) {
                                logger.info(`Optimizing thresholds for product ${product.inventory_id}: min_stock ${product.min_stock} → ${optimalMinStock}`);

                                product.min_stock = optimalMinStock;
                                await product.save();
                                optimized++;
                            }
                        }
                    }
                } catch (error) {
                    logger.error(`Error optimizing product ${product.inventory_id}:`, error);
                }
            }

            logger.info(`Threshold optimization: ${optimized} optimized, ${skipped} skipped`);
            return { optimized, skipped, total: products.length };
        } catch (error) {
            logger.error('Error in threshold optimization:', error);
            throw error;
        }
    }

    /**
     * Cleanup old risk assessments
     */
    async cleanupOldAssessments(daysToKeep = 90) {
        const { ProductRiskAssessment, sequelize } = require('../config/database');
        const { Op } = require('sequelize');

        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

            // Archive old assessments (in production, move to archive table)
            // For now, we'll just delete them
            const deleted = await ProductRiskAssessment.destroy({
                where: {
                    assessed_at: {
                        [Op.lt]: cutoffDate
                    },
                    // Keep critical assessments longer
                    risk_level: {
                        [Op.ne]: 'critical'
                    }
                }
            });

            logger.info(`Cleaned up ${deleted} old risk assessments (older than ${daysToKeep} days)`);
            return deleted;
        } catch (error) {
            logger.error('Error in cleanup:', error);
            throw error;
        }
    }

    /**
     * Run immediate assessment (for testing/manual trigger)
     */
    async runImmediateAssessment() {
        logger.info('Running immediate product risk assessment...');
        return await productRiskService.assessAllProducts();
    }
}

module.exports = new ProductRiskJobs();
