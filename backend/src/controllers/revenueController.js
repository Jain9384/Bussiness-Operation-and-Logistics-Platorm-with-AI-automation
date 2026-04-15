const revenueAnalytics = require('../services/revenueAnalytics');
const { RevenueRecord, Order, Inventory } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Revenue Controller
 * Handles all revenue analytics API endpoints
 */

module.exports = {
    /**
     * GET /api/revenue/overview
     * Dashboard summary (today, week, month, YTD)
     */
    async getOverview(req, res) {
        try {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay());
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const yearStart = new Date(now.getFullYear(), 0, 1);

            const [todayRevenue, weekRevenue, monthRevenue, yearRevenue] = await Promise.all([
                revenueAnalytics.calculateDailyRevenue(today),
                revenueAnalytics.calculateWeeklyRevenue(weekStart),
                revenueAnalytics.calculateMonthlyRevenue(now.getMonth() + 1, now.getFullYear()),
                revenueAnalytics.calculatePeriodRevenue(yearStart, now)
            ]);

            // Get previous periods for comparison
            const yesterdayStart = new Date(today);
            yesterdayStart.setDate(today.getDate() - 1);
            const prevWeekStart = new Date(weekStart);
            prevWeekStart.setDate(weekStart.getDate() - 7);
            const prevMonthStart = new Date(monthStart);
            prevMonthStart.setMonth(monthStart.getMonth() - 1);

            const [yesterdayRevenue, prevWeekRevenue, prevMonthRevenue] = await Promise.all([
                revenueAnalytics.calculateDailyRevenue(yesterdayStart),
                revenueAnalytics.calculateWeeklyRevenue(prevWeekStart),
                revenueAnalytics.calculateMonthlyRevenue(now.getMonth(), now.getFullYear())
            ]);

            // Calculate growth percentages
            const calculateGrowth = (current, previous) => {
                const curr = parseFloat(current.revenue_amount || 0);
                const prev = parseFloat(previous.revenue_amount || 0);
                if (prev === 0) return curr > 0 ? 100 : 0;
                return ((curr - prev) / prev) * 100;
            };

            res.json({
                success: true,
                data: {
                    today: {
                        ...todayRevenue,
                        growth: parseFloat(calculateGrowth(todayRevenue, yesterdayRevenue).toFixed(2))
                    },
                    week: {
                        ...weekRevenue,
                        growth: parseFloat(calculateGrowth(weekRevenue, prevWeekRevenue).toFixed(2))
                    },
                    month: {
                        ...monthRevenue,
                        growth: parseFloat(calculateGrowth(monthRevenue, prevMonthRevenue).toFixed(2))
                    },
                    year: yearRevenue
                }
            });
        } catch (error) {
            logger.error('Error getting revenue overview:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/by-period?type=daily|weekly|monthly&start=&end=
     * Time-based revenue aggregates
     */
    async getByPeriod(req, res) {
        try {
            const { type = 'daily', start, end } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    success: false,
                    error: 'start and end dates are required'
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            const data = await revenueAnalytics.getRevenueTimeSeries(startDate, endDate, type);
            const dataWithAnomalies = revenueAnalytics.detectAnomalies(data);

            res.json({
                success: true,
                data: dataWithAnomalies,
                summary: {
                    total_revenue: dataWithAnomalies.reduce((sum, d) => sum + parseFloat(d.revenue_amount || 0), 0),
                    total_orders: dataWithAnomalies.reduce((sum, d) => sum + parseInt(d.order_count || 0), 0),
                    anomaly_count: dataWithAnomalies.filter(d => d.is_anomaly).length
                }
            });
        } catch (error) {
            logger.error('Error getting revenue by period:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/by-product?start=&end=&limit=10
     * Product-level revenue breakdown
     */
    async getByProduct(req, res) {
        try {
            const { start, end, limit = 10 } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    success: false,
                    error: 'start and end dates are required'
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            const products = await Inventory.findAll({
                attributes: ['inventory_id', 'product_name', 'sku', 'category', 'price']
            });

            const productRevenues = await Promise.all(
                products.map(async (product) => {
                    const revenue = await revenueAnalytics.calculateProductRevenue(
                        product.inventory_id,
                        startDate,
                        endDate
                    );
                    return {
                        inventory_id: product.inventory_id,
                        product_name: product.product_name,
                        sku: product.sku,
                        category: product.category,
                        price: product.price,
                        ...revenue
                    };
                })
            );

            // Sort by revenue and limit
            const sorted = productRevenues
                .sort((a, b) => b.revenue_amount - a.revenue_amount)
                .slice(0, parseInt(limit));

            const totalRevenue = productRevenues.reduce((sum, p) => sum + p.revenue_amount, 0);

            // Add contribution percentage
            const withContribution = sorted.map(p => ({
                ...p,
                contribution_percent: totalRevenue > 0
                    ? parseFloat(((p.revenue_amount / totalRevenue) * 100).toFixed(2))
                    : 0
            }));

            res.json({
                success: true,
                data: withContribution,
                summary: {
                    total_revenue: parseFloat(totalRevenue.toFixed(2)),
                    product_count: products.length
                }
            });
        } catch (error) {
            logger.error('Error getting revenue by product:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/by-category?start=&end=
     * Category-level revenue breakdown
     */
    async getByCategory(req, res) {
        try {
            const { start, end } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    success: false,
                    error: 'start and end dates are required'
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            // Get unique categories
            const categories = await Inventory.findAll({
                attributes: [[Inventory.sequelize.fn('DISTINCT', Inventory.sequelize.col('category')), 'category']],
                raw: true
            });

            const categoryRevenues = await Promise.all(
                categories.map(async (cat) => {
                    const revenue = await revenueAnalytics.calculateCategoryRevenue(
                        cat.category,
                        startDate,
                        endDate
                    );
                    return {
                        category: cat.category,
                        ...revenue
                    };
                })
            );

            const totalRevenue = categoryRevenues.reduce((sum, c) => sum + c.revenue_amount, 0);

            // Add contribution percentage and sort
            const withContribution = categoryRevenues
                .map(c => ({
                    ...c,
                    contribution_percent: totalRevenue > 0
                        ? parseFloat(((c.revenue_amount / totalRevenue) * 100).toFixed(2))
                        : 0
                }))
                .sort((a, b) => b.revenue_amount - a.revenue_amount);

            res.json({
                success: true,
                data: withContribution,
                summary: {
                    total_revenue: parseFloat(totalRevenue.toFixed(2)),
                    category_count: categories.length
                }
            });
        } catch (error) {
            logger.error('Error getting revenue by category:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/anomalies?start=&end=&threshold=0.30
     * List of detected revenue anomalies
     */
    async getAnomalies(req, res) {
        try {
            const { start, end, threshold = 0.30 } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    success: false,
                    error: 'start and end dates are required'
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            const data = await revenueAnalytics.getRevenueTimeSeries(startDate, endDate, 'daily');
            const dataWithAnomalies = revenueAnalytics.detectAnomalies(data, parseFloat(threshold));

            const anomalies = dataWithAnomalies.filter(d => d.is_anomaly);

            res.json({
                success: true,
                data: anomalies,
                summary: {
                    total_anomalies: anomalies.length,
                    spikes: anomalies.filter(a => a.anomaly_type === 'spike').length,
                    drops: anomalies.filter(a => a.anomaly_type === 'drop').length,
                    threshold: parseFloat(threshold)
                }
            });
        } catch (error) {
            logger.error('Error getting anomalies:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/forecast?periods=7&window=7
     * Revenue forecast for next N periods
     */
    async getForecast(req, res) {
        try {
            const { periods = 7, window = 7 } = req.query;

            // Get last 30 days of data for forecasting
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - 30);

            const historicalData = await revenueAnalytics.getRevenueTimeSeries(
                startDate,
                endDate,
                'daily'
            );

            if (historicalData.length < parseInt(window)) {
                return res.status(400).json({
                    success: false,
                    error: `Insufficient historical data. Need at least ${window} days.`
                });
            }

            const forecasts = revenueAnalytics.forecastRevenue(
                historicalData,
                parseInt(periods),
                parseInt(window)
            );

            res.json({
                success: true,
                data: forecasts,
                metadata: {
                    method: 'Simple Moving Average',
                    window_size: parseInt(window),
                    historical_days: historicalData.length,
                    forecast_periods: parseInt(periods)
                }
            });
        } catch (error) {
            logger.error('Error getting forecast:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/revenue/trends?start=&end=&granularity=daily
     * Trend analysis with growth rates
     */
    async getTrends(req, res) {
        try {
            const { start, end, granularity = 'daily' } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    success: false,
                    error: 'start and end dates are required'
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            const analysis = await revenueAnalytics.getTrendAnalysis(
                startDate,
                endDate,
                granularity
            );

            res.json({
                success: true,
                data: analysis
            });
        } catch (error) {
            logger.error('Error getting trends:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
