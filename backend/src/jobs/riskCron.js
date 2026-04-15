const cron = require('node-cron');
const { models } = require('../config/database');
const { Order } = models;
const { Op } = require('sequelize');
const riskIntelligenceService = require('../services/riskIntelligenceService');
const logger = require('../utils/logger');

/**
 * Enterprise Risk Background Job
 * Runs every 5 minutes to refresh risks for all active shipments.
 */
const setupRiskCron = () => {
    // Cron: */5 * * * * (Every 5 minutes)
    cron.schedule('*/5 * * * *', async () => {
        logger.info('🕒 [Risk Cron] Starting global risk refresh for active orders...');
        try {
            // Fetch orders that are not delivered or cancelled AND haven't been updated in the last 4 minutes
            const activeOrders = await Order.findAll({
                where: {
                    status: { [Op.notIn]: ['Delivered', 'Cancelled', 'delivered', 'cancelled'] },
                    updated_at: { [Op.lt]: new Date(Date.now() - 4 * 60 * 1000) } // Safety check to avoid double-processing
                },
                attributes: ['id']
            });

            if (activeOrders.length === 0) {
                logger.info('[Risk Cron] No idle active orders require refreshing.');
                return;
            }

            logger.info(`[Risk Cron] Refreshing risk for ${activeOrders.length} orders...`);

            // Process sequentially to avoid API rate limits
            for (const order of activeOrders) {
                await riskIntelligenceService.calculateAndPersist(order.id);
            }

            logger.info('[Risk Cron] Global risk refresh completed successfully.');
        } catch (error) {
            console.error('[Risk Cron] Critical failure:', error.message);
            logger.error('[Risk Cron] Background job failed:', error);
        }
    });

    logger.info('✅ [Risk Cron] Registered: Refreshing active orders every 5 minutes.');
};

module.exports = { setupRiskCron };
