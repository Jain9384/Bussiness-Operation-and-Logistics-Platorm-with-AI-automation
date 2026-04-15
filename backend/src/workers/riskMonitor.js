const { Order, DeliveryRisk, OrderItem, sequelize } = require('../config/database');
const deliveryRiskEngine = require('../services/deliveryRiskService');
const { getIO } = require('../websocket');
const logger = require('../utils/logger');
const { scanAndCreateLowStockRisks, resolveRestockedRisks } = require('../services/lowStockRiskService');

let monitorInterval = null;
let lowStockInterval = null;

const startRiskMonitoring = () => {
    if (monitorInterval) return;

    // ─── LOW STOCK INVENTORY RISK SCANNER (every 2 minutes) ───────────
    if (!lowStockInterval) {
        // Run immediately on startup
        setTimeout(async () => {
            try {
                logger.info('[LowStockMonitor] Running initial inventory risk scan...');
                await resolveRestockedRisks();
                await scanAndCreateLowStockRisks();
            } catch (err) {
                logger.error('[LowStockMonitor] Initial startup scan failed:', err.message);
            }
        }, 5000); // 5s delay to let DB settle on startup

        lowStockInterval = setInterval(async () => {
            try {
                await resolveRestockedRisks();
                await scanAndCreateLowStockRisks();
            } catch (err) {
                logger.error('[LowStockMonitor] Scan error:', err.message);
            }
        }, 120000); // every 2 minutes

        logger.info('[LowStockMonitor] Low-stock inventory risk scanner started (2m interval)');
    }

    // ─── DELIVERY RISK MONITOR (every 5 minutes) ──────────────────────
    monitorInterval = setInterval(async () => {
        try {
            // Get all currently assigned or in-transit orders
            const activeOrders = await Order.findAll({
                where: {
                    status: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'assigned', 'processing', 'packed', 'shipped'] // Add standard statuses
                },
                include: [{ model: OrderItem, as: 'items' }]
            });

            if (activeOrders.length === 0) return;
            logger.info(`[RiskMonitor] Polling risk for ${activeOrders.length} active orders...`);

            const io = getIO();

            for (const order of activeOrders) {
                try {
                    // Extract shipping address string for geocoding
                    const sa = order.shipping_address || {};
                    const destStr = typeof sa === 'string' ? sa : `${sa.street || ''}, ${sa.city || ''}, ${sa.state || ''} ${sa.zip || ''}`;
                    if (!destStr || destStr.length < 5) continue; // Skip if no valid address

                    // Determine inventory sensitivity
                    const items = order.items || [];
                    const hasFragile = items.some(i => ['electronics', 'glass', 'sensors', 'high-value'].some(k => (i.product_name || '').toLowerCase().includes(k)));
                    const sensitivity = hasFragile ? 'HIGH' : 'LOW';

                    // Re-calculate (fetches APIs & caches)
                    const riskData = await deliveryRiskEngine.calculateRisk(
                        order.order_id || order.id,
                        destStr,
                        sensitivity
                    );

                    if (riskData) {
                        // Upsert into DeliveryRisk Table
                        const [riskRecord, created] = await DeliveryRisk.findOrCreate({
                            where: { order_id: order.order_id || order.id },
                            defaults: { ...riskData, order_id: order.order_id || order.id }
                        });
                        if (!created) {
                            await riskRecord.update(riskData);
                        }

                        // Broadcast to global risk channel
                        io.emit('delivery_risk_updated', riskData);

                        // Broadcast to specific order room
                        io.to((order.order_id || order.id).toString()).emit(`risk_update:${order.order_id || order.id}`, riskData);

                        // If risk becomes critical, alert dash/dispatchers globally
                        if (['HIGH', 'CRITICAL', 'high', 'critical'].includes(riskData.risk_level)) {
                            io.emit('critical_risk_alert', {
                                orderId: order.order_id || order.id,
                                level: riskData.risk_level,
                                message: `[${riskData.risk_level.toUpperCase()}] ${order.order_number}: Weather/Traffic risk elevated.`
                            });
                        }
                    }

                } catch (calcError) {
                    logger.error(`[RiskMonitor] Error evaluating order ${order.order_id || order.id}:`, calcError.message);
                }
            }
        } catch (err) {
            logger.error('[RiskMonitor] Check cycle failed:', err.message);
        }
    }, 300000); // 300s = 5 minutes

    logger.info('[RiskMonitor] Background Delivery Risk monitoring started (5m interval)');
};

module.exports = { startRiskMonitoring };
