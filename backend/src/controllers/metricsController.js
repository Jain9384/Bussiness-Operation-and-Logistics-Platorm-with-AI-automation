const { Order, Shipment, Sequelize } = require('../models');
const logger = require('../utils/logger');

/**
 * MetricsController handles real-time data aggregation for the dashboard.
 */
class MetricsController {
    
    /**
     * Get Total Revenue (Sum of all order totals)
     */
    static async getRevenue(req, res) {
        try {
            const revenue = await Order.sum('total_amount');
            res.json({ success: true, data: { totalRevenue: revenue || 0 } });
        } catch (err) {
            logger.error('[Metrics] Revenue fetch failed:', err.message);
            res.status(500).json({ success: false, error: err.message });
        }
    }

    /**
     * Get Total Orders Count
     */
    static async getOrdersCount(req, res) {
        try {
            const count = await Order.count();
            res.json({ success: true, data: { totalOrders: count || 0 } });
        } catch (err) {
            logger.error('[Metrics] Orders count fetch failed:', err.message);
            res.status(500).json({ success: false, error: err.message });
        }
    }

    /**
     * Get Fulfillment Rate (Delivered Orders / Total Orders)
     */
    static async getFulfillmentRate(req, res) {
        try {
            const total = await Order.count();
            if (total === 0) return res.json({ success: true, data: { fulfillmentRate: 100 } });
            
            const delivered = await Order.count({ where: { status: 'Delivered' } });
            const rate = ((delivered / total) * 100).toFixed(1);
            
            res.json({ success: true, data: { fulfillmentRate: parseFloat(rate) } });
        } catch (err) {
            logger.error('[Metrics] Fulfillment rate fetch failed:', err.message);
            res.status(500).json({ success: false, error: err.message });
        }
    }

    /**
     * Get SLA Breaches (Count of delayed shipments)
     */
    static async getSLABreaches(req, res) {
        try {
            const breaches = await Shipment.count({ 
                where: { 
                    [Sequelize.Op.or]: [
                        { status: 'delayed' },
                        { delay_days: { [Sequelize.Op.gt]: 0 } }
                    ]
                } 
            });
            res.json({ success: true, data: { slaBreaches: breaches || 0 } });
        } catch (err) {
            logger.error('[Metrics] SLA breaches fetch failed:', err.message);
            res.status(500).json({ success: false, error: err.message });
        }
    }

    /**
     * Helper to get date filter based on range
     */
    static _getDateFilter(range) {
        const now = new Date();
        const start = new Date();
        
        switch (range?.toLowerCase()) {
            case 'day':
            case 'today':
                start.setHours(0, 0, 0, 0);
                break;
            case 'week':
                start.setDate(now.getDate() - 7);
                break;
            case 'month':
            default:
                start.setDate(1);
                start.setHours(0, 0, 0, 0);
                break;
        }

        return { [Sequelize.Op.gte]: start };
    }

    /**
     * Get All Dashboard Metrics in one go (Optimized for load)
     */
    static async getAllMetrics(req, res) {
        try {
            const { range } = req.query;
            const dateFilter = this._getDateFilter(range);
            const whereClause = { created_at: dateFilter };

            const [revenue, total, delivered, breaches] = await Promise.all([
                Order.sum('total_amount', { where: whereClause }),
                Order.count({ where: whereClause }),
                Order.count({ where: { ...whereClause, status: 'Delivered' } }),
                Shipment.count({ 
                    where: { 
                        created_at: dateFilter,
                        [Sequelize.Op.or]: [
                            { status: 'delayed' },
                            { delay_days: { [Sequelize.Op.gt]: 0 } }
                        ]
                    } 
                })
            ]);

            const fulfillmentRate = total > 0 ? ((delivered / total) * 100).toFixed(1) : 100;

            res.json({
                success: true,
                data: {
                    totalRevenue: revenue || 0,
                    totalOrders: total || 0,
                    fulfillmentRate: parseFloat(fulfillmentRate),
                    slaBreaches: breaches || 0,
                    range: range || 'month',
                    timestamp: new Date()
                }
            });
        } catch (err) {
            logger.error('[Metrics] Bulk fetch failed:', err.message);
            res.status(500).json({ success: false, error: err.message });
        }
    }
}

module.exports = MetricsController;
