const logger = require('./utils/logger');
const { Order, DeliveryRisk } = require('./models');
const deliveryRiskEngine = require('./services/deliveryRiskService');
const { Op } = require('sequelize');

const setupScheduledTasks = () => {
    logger.info('Scheduled tasks initialized');

    // Re-evaluate delivery risk for active orders every 5 minutes
    setInterval(async () => {
        try {
            logger.info('Starting periodic delivery risk assessment...');
            const activeOrders = await Order.findAll({
                where: {
                    status: {
                        [Op.in]: ['created', 'processing', 'shipped', 'confirmed']
                    }
                }
            });

            logger.info(`Re-evaluating risk for ${activeOrders.length} active orders`);

            for (const order of activeOrders) {
                try {
                    const address = order.shipping_address;
                    if (!address) continue;

                    const result = await deliveryRiskEngine.calculateRisk(order.order_id, address);

                    await DeliveryRisk.upsert({
                        order_id: order.order_id,
                        latitude: result.latitude,
                        longitude: result.longitude,
                        formatted_address: result.formatted_address,
                        place_id: result.place_id,
                        weather_condition: result.weather_condition,
                        weather_alert: result.weather_alert,
                        weather_temp: result.weather_temp,
                        weather_score: result.weather_score,
                        traffic_delay_mins: result.traffic_delay_mins,
                        traffic_incident: result.traffic_incident,
                        traffic_score: result.traffic_score,
                        distance_km: result.distance_km,
                        risk_score: result.risk_score,
                        risk_level: result.risk_level,
                        last_calculated_at: new Date()
                    });
                } catch (err) {
                    logger.error(`Failed to update risk for order ${order.order_id}:`, err);
                }
            }
            logger.info('Periodic delivery risk assessment completed');
        } catch (error) {
            logger.error('Error in periodic risk assessment:', error);
        }
    }, 5 * 60 * 1000); // 5 minutes

    const cron = require('node-cron');
    const embeddingSync = require('./services/embeddingSync');
    const predictionJobs = require('./jobs/predictionJobs');

    // Start prediction engine jobs
    predictionJobs.start();

    // Retrain Data-Aware AI Assistant (process pending embeddings)
    cron.schedule('0 */6 * * *', async () => {
        logger.info('Starting periodic AI retraining and embedding sync (every 6 hours)...');
        try {
            await embeddingSync.processQueue();
        } catch (err) {
            logger.error('Failed periodic AI embedding sync:', err);
        }
    });

};

module.exports = { setupScheduledTasks };
