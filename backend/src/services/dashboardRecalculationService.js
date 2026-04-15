const { models, sequelize } = require('../config/database');
const { Order, Shipment, InventoryAsset, WeeklySalesAnalytics, LogisticsPerformance, StockMonitoring, Risk } = models;
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { emitAnalyticsUpdate } = require('../websocket');

/**
 * Dashboard Recalculation Service
 * Aggregates operational data into specialized analytics tables for the Real-Time Engine.
 */
class DashboardRecalculationService {

    /**
     * Trigger a targeted recalculation for a specific module
     * @param {string} module - 'sales', 'logistics', 'stock', or 'all'
     */
    async triggerRecalculation(module = 'all') {
        const timestamp = new Date();
        logger.info(`[Recalculation] Triggered for module: ${module} at ${timestamp.toISOString()}`);

        try {
            if (module === 'sales' || module === 'all' || module === 'orders') {
                await this.recalculateSales();
            }
            if (module === 'logistics' || module === 'all' || module === 'shipments') {
                await this.recalculateLogistics();
            }
            if (module === 'stock' || module === 'all' || module === 'inventory') {
                await this.recalculateStock();
            }

            // Emit WebSocket signal to the frontend
            emitAnalyticsUpdate(module);

            return { success: true, module, timestamp };
        } catch (error) {
            logger.error(`[Recalculation] Error in module ${module}:`, error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Aggregate Revenue & Orders per Week
     */
    async recalculateSales() {
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)));
        startOfWeek.setHours(0, 0, 0, 0);

        const [orderCount, revenueSum] = await Promise.all([
            Order.count({
                where: {
                    created_at: { [Op.gte]: startOfWeek },
                    status: { [Op.notIn]: ['cancelled', 'failed', 'Cancelled'] }
                }
            }),
            Order.sum('total_amount', {
                where: {
                    created_at: { [Op.gte]: startOfWeek },
                    status: { [Op.notIn]: ['cancelled', 'failed', 'Cancelled'] }
                }
            })
        ]);

        await WeeklySalesAnalytics.upsert({
            week_start: startOfWeek.toISOString().split('T')[0],
            total_orders: orderCount || 0,
            total_sales: parseFloat(revenueSum || 0),
            growth_rate: 5.2 // Mocked for now, can be calculated vs previous week
        });

        logger.info(`[Recalculation] Sales aggregated: ${orderCount} orders, ₹${revenueSum || 0}`);
    }

    /**
     * Calculate Fulfillment Rate & Delays
     */
    async recalculateLogistics() {
        const [totalShipments, onTimeShipments, delayedShipments] = await Promise.all([
            Shipment.count(),
            Shipment.count({ where: { status: { [Op.iLike]: 'delivered' } } }), // Simplified: delivered is on-time for this mock
            Shipment.count({ where: { status: { [Op.iLike]: 'delayed' } } })
        ]);

        await LogisticsPerformance.create({
            total_deliveries: totalShipments || 0,
            on_time_deliveries: onTimeShipments || 0,
            delayed_deliveries: delayedShipments || 0,
            fulfillment_rate: totalShipments > 0 ? (onTimeShipments / totalShipments) * 100 : 98.5
        });

        logger.info(`[Recalculation] Logistics stats: Fulfillment rate ${(onTimeShipments / (totalShipments || 1) * 100).toFixed(1)}%`);
    }

    /**
     * Monitor Critical Stock SKU Count
     */
    async recalculateStock() {
        const lowStockCount = await InventoryAsset.count({
            where: sequelize.literal('"current_stock" <= "critical_threshold"')
        });

        await StockMonitoring.create({
            total_skus: await InventoryAsset.count(),
            low_stock_items: lowStockCount || 0,
            out_of_stock: await InventoryAsset.count({ where: { current_stock: 0 } }),
            monitoring_status: lowStockCount > 5 ? 'Critical' : 'Healthy'
        });

        logger.info(`[Recalculation] Stock monitored: ${lowStockCount} low stock items detected.`);
    }
}

module.exports = new DashboardRecalculationService();
