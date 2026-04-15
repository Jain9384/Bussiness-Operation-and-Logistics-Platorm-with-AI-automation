const { calculateRealtimeOrderRisk } = require('../services/orderRiskEngine');
const { models } = require('../config/database');
const logger = require('../utils/logger');

let riskWorkerInterval;

/**
 * Enterprise Level Risk Recalculator Engine
 * Polls active un-delivered orders every 5 minutes 
 */
function startRiskWorker() {
    logger.info('[CRON] Starting Enterprise Background Risk Worker...');
    
    // Check every 5 minutes (300,000ms)
    riskWorkerInterval = setInterval(async () => {
        try {
            logger.info('[CRON] Initializing risk calculation sequence across active orders...');
            const orders = await models.Order.findAll({
                where: { status: ['confirmed', 'processing', 'shipped'] }
            });

            for (let order of orders) {
                await calculateRealtimeOrderRisk(order.id);
            }
        } catch (error) {
            logger.error('[CRON] Risk Worker Failure:', error.message);
        }
    }, 30000); 
}

function stopRiskWorker() {
    if (riskWorkerInterval) {
        clearInterval(riskWorkerInterval);
    }
}

module.exports = { startRiskWorker, stopRiskWorker };
