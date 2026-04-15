const { Order, Risk, RealTimeAlert, Employee, InventoryAsset } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Enterprise Dashboard Controller - Refactored for Schema Alignment
 */

// Get summary statistics for the dashboard top cards
const getSummaryStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thisMonth = new Date();
        thisMonth.setDate(1);
        thisMonth.setHours(0, 0, 0, 0);

        // Order counts
        const todayCount = await Order.count({ where: { created_at: { [Op.gte]: today } } });
        const monthCount = await Order.count({ where: { created_at: { [Op.gte]: thisMonth } } });
        const activeCount = await Order.count({ where: { status: { [Op.notIn]: ['delivered', 'cancelled', 'DELIVERED', 'CANCELLED'] } } });
        const deliveredCount = await Order.count({ where: { status: { [Op.iLike]: 'delivered' } } });
        const delayedCount = await Order.count({ where: { status: { [Op.iLike]: 'delayed' } } });

        // Risk & Alerts
        const activeRisks = await Risk.count({ where: { status: { [Op.iLike]: 'Active' } } });
        const unresolvedAlerts = await RealTimeAlert.count();

        res.json({
            success: true,
            data: {
                orders: { today: todayCount, thisMonth: monthCount, active: activeCount, delivered: deliveredCount, delayed: delayedCount },
                events: { active: 0 },
                risks: { active: activeRisks },
                alerts: { unresolved: unresolvedAlerts }
            }
        });
    } catch (error) {
        logger.error('Dashboard Stats Error:', error);
        res.status(500).json({ success: false, message: 'Error fetching stats', error: error.message });
    }
};

// Get order metrics for charts
const getOrderMetrics = async (req, res) => {
    try {
        const { timeRange = '7d' } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (parseInt(timeRange) || 7));

        const stats = await Order.findAll({
            attributes: [
                'status',
                [Order.sequelize.fn('COUNT', Order.sequelize.col('order_id')), 'count']
            ],
            where: { created_at: { [Op.gte]: startDate } },
            group: ['status'],
            raw: true
        });

        res.json({ success: true, data: { byStatus: stats, timeRange } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get sales analytics
const getSalesAnalytics = async (req, res) => {
    try {
        const { range = 'week' } = req.query;
        const startDate = new Date();
        if (range === 'month') startDate.setMonth(startDate.getMonth() - 1);
        else startDate.setDate(startDate.getDate() - 7);

        const orders = await Order.findAll({
            where: { created_at: { [Op.gte]: startDate } },
            attributes: ['created_at', 'total_amount'],
            raw: true
        });

        res.json({ success: true, data: { chartData: orders, range, totalRevenue: orders.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0) } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get AI Insights (Legacy/Simple)
const getAIInsights = async (req, res) => {
    try {
        const activeRisks = await Risk.count({ where: { status: 'Active' } });
        res.json({
            success: true,
            data: [
                { feature: 'Route Optimization', status: 'Active', impact: 'Real-time monitoring enabled', icon: '🗺️' },
                { feature: 'Risk Detection', status: 'Active', impact: `${activeRisks} active risks tracked`, icon: '🛡️' }
            ]
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get Actionable AI Engine Insights (Deep RAG)
const getAIEngineInsights = async (req, res) => {
    try {
        const aiInsightsService = require('../services/aiInsightsService');
        const summary = await aiInsightsService.getExecutiveSummary();
        
        // Extract 3 clean panels for the UI
        const insights = {
            insight: summary.data.criticalRisks > 0 
                ? `Critical: ${summary.data.criticalRisks} risks detected in ${summary.data.topRisk?.type || 'operations'}.`
                : "Operational health is stable with no critical risks detected.",
            prediction: `Revenue trend is ${summary.data.revenueTrend} with ${summary.data.bottlenecks.length} potential bottlenecks identified.`,
            action: summary.data.topRisk 
                ? `Immediate Focus: ${summary.data.topRisk.description || 'Review system logs'}`
                : "Maintain current operational parameters and monitor logistics drift."
        };

        res.json({ success: true, data: insights });
    } catch (error) {
        logger.error('AI Engine Error:', error);
        res.status(500).json({ success: false, message: 'AI Engine offline' });
    }
};

// Get Inventory Status
const getInventoryStatus = async (req, res) => {
    try {
        const items = await InventoryAsset.findAll();
        let low = 0, normal = 0;
        items.forEach(i => {
            if (i.current_stock < i.critical_threshold) low++;
            else normal++;
        });
        res.json({ success: true, data: [{ name: 'Normal', value: normal }, { name: 'Low Stock', value: low }] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = {
    getSummaryStats,
    getOrderMetrics,
    getSalesAnalytics,
    getAIInsights,
    getAIEngineInsights,
    getInventoryStatus,
    getDelayedOrders: async (req, res) => {
        try {
            const delayed = await Order.findAll({
                where: { status: { [Op.iLike]: 'delayed' } },
                limit: 10
            });
            res.json({ success: true, data: delayed });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    },
    getRealtimeMetrics: (req, res) => res.json({ success: true, data: {} }),
    getDeliveryPerformance: (req, res) => res.json({ success: true, data: [] }),
    getRecentAlerts: async (req, res) => {
        try {
            const alerts = await RealTimeAlert.findAll({
                limit: 5,
                order: [['created_at', 'DESC']]
            });
            res.json({ success: true, data: alerts });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    },
    getOrders: async (req, res) => {
        try {
            const orders = await Order.findAll({
                limit: 20,
                order: [['created_at', 'DESC']],
                include: [{ model: Order, as: 'items', model: require('../models/OrderItem'), as: 'items' }]
            });
            res.json({ success: true, data: orders });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    },
    // Handler for real-time dashboard module polling
    getDashboardModuleData: async (req, res) => {
        try {
            const { module: moduleName } = req.params;
            const { fetchModuleData } = require('../websocket');
            const data = await fetchModuleData(moduleName);
            res.json({ success: true, module: moduleName, data });
        } catch (error) {
            logger.error(`Dashboard API Error [${req.params.module}]:`, error.message);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },
    // Bulk Initial Hydration for Analytics Dashboard
    getBulkDashboardData: async (req, res) => {
        try {
            const { fetchModuleData } = require('../websocket');
            const modules = [
                'geo_risks', 'login_activity', 'sales', 'module_engagement',
                'logistics', 'activity', 'bottlenecks', 'inventory', 'risks'
            ];

            const results = await Promise.all(modules.map(async (m) => ({
                module: m,
                data: await fetchModuleData(m)
            })));

            const consolidatedData = results.reduce((acc, curr) => {
                acc[curr.module] = curr.data;
                return acc;
            }, {});

            res.json({
                success: true,
                timestamp: new Date(),
                data: consolidatedData
            });
        } catch (error) {
            logger.error('Dashboard Bulk API Error:', error.message);
            res.status(500).json({ success: false, message: 'Failed to fetch bulk dashboard data' });
        }
    }
};
