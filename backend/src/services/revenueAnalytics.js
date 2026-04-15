const { sequelize, Order, Inventory, RevenueRecord } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Revenue Analytics Service
 * Handles all revenue calculations, aggregations, anomaly detection, and forecasting
 */

class RevenueAnalyticsService {
    /**
     * Calculate revenue for a single order
     * Formula: quantity × unit_price_snapshot
     */
    async calculateOrderRevenue(orderId) {
        try {
            const order = await Order.findByPk(orderId, {
                include: [{ model: Inventory, as: 'inventory_item' }]
            });

            if (!order) {
                throw new Error(`Order ${orderId} not found`);
            }

            // If unit_price_snapshot exists, use it (historical accuracy)
            // Otherwise fall back to current inventory price
            const unitPrice = order.unit_price_snapshot || order.inventory_item?.price || 0;
            const unitCost = order.unit_cost_snapshot || order.inventory_item?.cost || 0;

            // Calculate based on weight_kg as quantity proxy
            const quantity = order.weight_kg || 1;
            const revenue = quantity * unitPrice;
            const totalCost = quantity * unitCost;

            // Calculate profit margin: (revenue - cost) / revenue × 100
            let profitMargin = 0;
            if (revenue > 0) {
                profitMargin = ((revenue - totalCost) / revenue) * 100;
            }

            return {
                revenue_amount: parseFloat(revenue.toFixed(2)),
                profit_margin: parseFloat(profitMargin.toFixed(2)),
                unit_price: unitPrice,
                unit_cost: unitCost,
                quantity
            };
        } catch (error) {
            logger.error('Error calculating order revenue:', error);
            throw error;
        }
    }

    /**
     * Calculate product revenue for a time period
     */
    async calculateProductRevenue(inventoryId, startDate, endDate) {
        try {
            const orders = await Order.findAll({
                where: {
                    inventory_id: inventoryId,
                    created_at: {
                        [Op.between]: [startDate, endDate]
                    },
                    status: {
                        [Op.notIn]: ['cancelled', 'failed']
                    }
                }
            });

            const revenue = orders.reduce((sum, order) => sum + (parseFloat(order.revenue_amount) || 0), 0);
            const orderCount = orders.length;

            return {
                revenue_amount: parseFloat(revenue.toFixed(2)),
                order_count: orderCount,
                avg_order_value: orderCount > 0 ? parseFloat((revenue / orderCount).toFixed(2)) : 0
            };
        } catch (error) {
            logger.error('Error calculating product revenue:', error);
            throw error;
        }
    }

    /**
     * Calculate category revenue for a time period
     */
    async calculateCategoryRevenue(category, startDate, endDate) {
        try {
            const orders = await Order.findAll({
                include: [{
                    model: Inventory,
                    as: 'inventory_item',
                    where: { category },
                    required: true
                }],
                where: {
                    created_at: {
                        [Op.between]: [startDate, endDate]
                    },
                    status: {
                        [Op.notIn]: ['cancelled', 'failed']
                    }
                }
            });

            const revenue = orders.reduce((sum, order) => sum + (parseFloat(order.revenue_amount) || 0), 0);
            const orderCount = orders.length;

            return {
                revenue_amount: parseFloat(revenue.toFixed(2)),
                order_count: orderCount,
                avg_order_value: orderCount > 0 ? parseFloat((revenue / orderCount).toFixed(2)) : 0
            };
        } catch (error) {
            logger.error('Error calculating category revenue:', error);
            throw error;
        }
    }

    /**
     * Calculate daily revenue
     */
    async calculateDailyRevenue(date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return this.calculatePeriodRevenue(startOfDay, endOfDay);
    }

    /**
     * Calculate weekly revenue
     */
    async calculateWeeklyRevenue(weekStart) {
        const startOfWeek = new Date(weekStart);
        const endOfWeek = new Date(weekStart);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        return this.calculatePeriodRevenue(startOfWeek, endOfWeek);
    }

    /**
     * Calculate monthly revenue
     */
    async calculateMonthlyRevenue(month, year) {
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

        return this.calculatePeriodRevenue(startOfMonth, endOfMonth);
    }

    /**
     * Generic period revenue calculation
     */
    async calculatePeriodRevenue(startDate, endDate) {
        try {
            const result = await Order.findAll({
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('revenue_amount')), 'total_revenue'],
                    [sequelize.fn('COUNT', sequelize.col('order_id')), 'order_count'],
                    [sequelize.fn('AVG', sequelize.col('revenue_amount')), 'avg_order_value']
                ],
                where: {
                    created_at: {
                        [Op.between]: [startDate, endDate]
                    },
                    status: {
                        [Op.notIn]: ['cancelled', 'failed']
                    }
                },
                raw: true
            });

            const data = result[0] || {};

            return {
                revenue_amount: parseFloat(data.total_revenue || 0).toFixed(2),
                order_count: parseInt(data.order_count || 0),
                avg_order_value: parseFloat(data.avg_order_value || 0).toFixed(2),
                period_start: startDate,
                period_end: endDate
            };
        } catch (error) {
            logger.error('Error calculating period revenue:', error);
            throw error;
        }
    }

    /**
     * Detect anomalies in revenue data
     * Threshold: ±30% variance from average
     */
    detectAnomalies(revenueData, threshold = 0.30) {
        try {
            if (!revenueData || revenueData.length < 2) {
                return revenueData;
            }

            const results = [];

            for (let i = 0; i < revenueData.length; i++) {
                const current = revenueData[i];
                let isAnomaly = false;
                let variancePercent = 0;

                if (i > 0) {
                    // Compare with previous period
                    const previous = revenueData[i - 1];
                    const prevRevenue = parseFloat(previous.revenue_amount || 0);
                    const currRevenue = parseFloat(current.revenue_amount || 0);

                    // Safeguard against division by zero
                    if (prevRevenue === 0) {
                        variancePercent = currRevenue > 0 ? 100 : 0;
                    } else {
                        variancePercent = ((currRevenue - prevRevenue) / prevRevenue) * 100;
                    }

                    // Check if variance exceeds threshold
                    isAnomaly = Math.abs(variancePercent / 100) > threshold;
                }

                results.push({
                    ...current,
                    variance_percent: parseFloat(variancePercent.toFixed(2)),
                    is_anomaly: isAnomaly,
                    anomaly_type: variancePercent > 0 ? 'spike' : 'drop'
                });
            }

            return results;
        } catch (error) {
            logger.error('Error detecting anomalies:', error);
            throw error;
        }
    }

    /**
     * Forecast revenue using Simple Moving Average
     * @param {Array} historicalData - Array of revenue records
     * @param {Number} periods - Number of periods to forecast
     * @param {Number} windowSize - Moving average window (default: 7)
     */
    forecastRevenue(historicalData, periods = 7, windowSize = 7) {
        try {
            if (!historicalData || historicalData.length < windowSize) {
                return [];
            }

            const forecasts = [];
            const revenueValues = historicalData.map(d => parseFloat(d.revenue_amount || 0));

            // Calculate initial moving average
            let sum = revenueValues.slice(-windowSize).reduce((a, b) => a + b, 0);
            let movingAvg = sum / windowSize;

            for (let i = 0; i < periods; i++) {
                forecasts.push({
                    period: i + 1,
                    forecast_amount: parseFloat(movingAvg.toFixed(2)),
                    confidence: 'medium' // Simple SMA has medium confidence
                });

                // Update moving average with forecasted value
                sum = sum - revenueValues[revenueValues.length - windowSize + i] + movingAvg;
                movingAvg = sum / windowSize;
            }

            return forecasts;
        } catch (error) {
            logger.error('Error forecasting revenue:', error);
            throw error;
        }
    }

    /**
     * Get trend analysis for a period
     */
    async getTrendAnalysis(startDate, endDate, granularity = 'daily') {
        try {
            const data = await this.getRevenueTimeSeries(startDate, endDate, granularity);

            if (data.length < 2) {
                return {
                    trend: 'insufficient_data',
                    growth_rate: 0,
                    data
                };
            }

            // Calculate overall growth rate
            const firstRevenue = parseFloat(data[0].revenue_amount || 0);
            const lastRevenue = parseFloat(data[data.length - 1].revenue_amount || 0);

            let growthRate = 0;
            if (firstRevenue > 0) {
                growthRate = ((lastRevenue - firstRevenue) / firstRevenue) * 100;
            }

            // Determine trend direction
            let trend = 'stable';
            if (growthRate > 5) trend = 'growing';
            else if (growthRate < -5) trend = 'declining';

            return {
                trend,
                growth_rate: parseFloat(growthRate.toFixed(2)),
                total_revenue: data.reduce((sum, d) => sum + parseFloat(d.revenue_amount || 0), 0),
                avg_revenue: data.reduce((sum, d) => sum + parseFloat(d.revenue_amount || 0), 0) / data.length,
                data: this.detectAnomalies(data)
            };
        } catch (error) {
            logger.error('Error getting trend analysis:', error);
            throw error;
        }
    }

    /**
     * Get revenue time series data
     */
    async getRevenueTimeSeries(startDate, endDate, granularity = 'daily') {
        try {
            let dateFormat;
            switch (granularity) {
                case 'daily':
                    dateFormat = '%Y-%m-%d';
                    break;
                case 'weekly':
                    dateFormat = '%Y-%W';
                    break;
                case 'monthly':
                    dateFormat = '%Y-%m';
                    break;
                default:
                    dateFormat = '%Y-%m-%d';
            }

            const result = await Order.findAll({
                attributes: [
                    [sequelize.fn('DATE_TRUNC', granularity, sequelize.col('created_at')), 'period'],
                    [sequelize.fn('SUM', sequelize.col('revenue_amount')), 'revenue_amount'],
                    [sequelize.fn('COUNT', sequelize.col('order_id')), 'order_count']
                ],
                where: {
                    created_at: {
                        [Op.between]: [startDate, endDate]
                    },
                    status: {
                        [Op.notIn]: ['cancelled', 'failed']
                    }
                },
                group: [sequelize.fn('DATE_TRUNC', granularity, sequelize.col('created_at'))],
                order: [[sequelize.fn('DATE_TRUNC', granularity, sequelize.col('created_at')), 'ASC']],
                raw: true
            });

            return result.map(r => ({
                period: r.period,
                revenue_amount: parseFloat(r.revenue_amount || 0).toFixed(2),
                order_count: parseInt(r.order_count || 0)
            }));
        } catch (error) {
            logger.error('Error getting revenue time series:', error);
            throw error;
        }
    }

    /**
     * Create or update revenue record (idempotent)
     */
    async upsertRevenueRecord(recordData) {
        try {
            const { record_type, reference_id, period_start } = recordData;

            const [record, created] = await RevenueRecord.upsert({
                ...recordData,
                updated_at: new Date()
            }, {
                conflictFields: ['record_type', 'reference_id', 'period_start']
            });

            logger.info(`Revenue record ${created ? 'created' : 'updated'}: ${record_type}`);
            return record;
        } catch (error) {
            logger.error('Error upserting revenue record:', error);
            throw error;
        }
    }
}

module.exports = new RevenueAnalyticsService();
