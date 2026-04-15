const cron = require('node-cron');
const revenueAnalytics = require('../services/revenueAnalytics');
const { RevenueRecord, Alert } = require('../models');
const logger = require('../utils/logger');

/**
 * Revenue Aggregation Jobs
 * Scheduled tasks to aggregate revenue data and detect anomalies
 */

class RevenueAggregationJobs {
    constructor() {
        this.jobs = [];
    }

    /**
     * Start all scheduled jobs
     */
    start() {
        logger.info('Starting revenue aggregation jobs...');

        // Daily aggregation - runs at 00:05 AM every day
        const dailyJob = cron.schedule('5 0 * * *', async () => {
            await this.aggregateDailyRevenue();
        }, {
            scheduled: true,
            timezone: "America/New_York" // Adjust to your timezone
        });
        this.jobs.push({ name: 'daily_aggregation', job: dailyJob });

        // Weekly aggregation - runs at 00:15 AM every Sunday
        const weeklyJob = cron.schedule('15 0 * * 0', async () => {
            await this.aggregateWeeklyRevenue();
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'weekly_aggregation', job: weeklyJob });

        // Monthly aggregation - runs at 00:30 AM on 1st of every month
        const monthlyJob = cron.schedule('30 0 1 * *', async () => {
            await this.aggregateMonthlyRevenue();
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'monthly_aggregation', job: monthlyJob });

        logger.info(`Started ${this.jobs.length} revenue aggregation jobs`);
    }

    /**
     * Stop all jobs
     */
    stop() {
        this.jobs.forEach(({ name, job }) => {
            job.stop();
            logger.info(`Stopped job: ${name}`);
        });
        this.jobs = [];
    }

    /**
     * Aggregate yesterday's revenue
     */
    async aggregateDailyRevenue() {
        try {
            logger.info('Running daily revenue aggregation...');

            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);

            const endOfDay = new Date(yesterday);
            endOfDay.setHours(23, 59, 59, 999);

            // Calculate revenue
            const revenueData = await revenueAnalytics.calculateDailyRevenue(yesterday);

            // Get previous day for comparison
            const dayBefore = new Date(yesterday);
            dayBefore.setDate(dayBefore.getDate() - 1);
            const prevDayData = await revenueAnalytics.calculateDailyRevenue(dayBefore);

            // Calculate variance
            const prevRevenue = parseFloat(prevDayData.revenue_amount || 0);
            const currRevenue = parseFloat(revenueData.revenue_amount || 0);
            let variancePercent = 0;

            if (prevRevenue > 0) {
                variancePercent = ((currRevenue - prevRevenue) / prevRevenue) * 100;
            }

            const isAnomaly = Math.abs(variancePercent / 100) > 0.30; // 30% threshold

            // Upsert revenue record (idempotent)
            await revenueAnalytics.upsertRevenueRecord({
                record_type: 'daily',
                reference_id: null,
                revenue_amount: revenueData.revenue_amount,
                order_count: revenueData.order_count,
                period_start: yesterday,
                period_end: endOfDay,
                variance_percent: parseFloat(variancePercent.toFixed(2)),
                is_anomaly: isAnomaly,
                metadata: {
                    avg_order_value: revenueData.avg_order_value
                }
            });

            // Create alert if anomaly detected
            if (isAnomaly) {
                const anomalyType = variancePercent > 0 ? 'spike' : 'drop';
                await Alert.create({
                    alert_type: 'revenue_anomaly',
                    severity: Math.abs(variancePercent) > 50 ? 'high' : 'medium',
                    title: `Revenue ${anomalyType === 'spike' ? 'Spike' : 'Drop'} Detected`,
                    message: `Daily revenue ${anomalyType} of ${Math.abs(variancePercent).toFixed(1)}% detected on ${yesterday.toISOString().split('T')[0]}. Current: $${currRevenue}, Previous: $${prevRevenue}`,
                    status: 'active'
                });
                logger.warn(`Revenue anomaly detected: ${variancePercent.toFixed(2)}%`);
            }

            logger.info(`Daily aggregation complete: $${revenueData.revenue_amount}, ${revenueData.order_count} orders`);
        } catch (error) {
            logger.error('Error in daily revenue aggregation:', error);
        }
    }

    /**
     * Aggregate last week's revenue
     */
    async aggregateWeeklyRevenue() {
        try {
            logger.info('Running weekly revenue aggregation...');

            const lastSunday = new Date();
            lastSunday.setDate(lastSunday.getDate() - 7);
            lastSunday.setHours(0, 0, 0, 0);

            const revenueData = await revenueAnalytics.calculateWeeklyRevenue(lastSunday);

            // Get previous week for comparison
            const weekBefore = new Date(lastSunday);
            weekBefore.setDate(weekBefore.getDate() - 7);
            const prevWeekData = await revenueAnalytics.calculateWeeklyRevenue(weekBefore);

            // Calculate variance
            const prevRevenue = parseFloat(prevWeekData.revenue_amount || 0);
            const currRevenue = parseFloat(revenueData.revenue_amount || 0);
            let variancePercent = 0;

            if (prevRevenue > 0) {
                variancePercent = ((currRevenue - prevRevenue) / prevRevenue) * 100;
            }

            const isAnomaly = Math.abs(variancePercent / 100) > 0.30;

            const endOfWeek = new Date(lastSunday);
            endOfWeek.setDate(endOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);

            await revenueAnalytics.upsertRevenueRecord({
                record_type: 'weekly',
                reference_id: null,
                revenue_amount: revenueData.revenue_amount,
                order_count: revenueData.order_count,
                period_start: lastSunday,
                period_end: endOfWeek,
                variance_percent: parseFloat(variancePercent.toFixed(2)),
                is_anomaly: isAnomaly,
                metadata: {
                    avg_order_value: revenueData.avg_order_value
                }
            });

            logger.info(`Weekly aggregation complete: $${revenueData.revenue_amount}`);
        } catch (error) {
            logger.error('Error in weekly revenue aggregation:', error);
        }
    }

    /**
     * Aggregate last month's revenue
     */
    async aggregateMonthlyRevenue() {
        try {
            logger.info('Running monthly revenue aggregation...');

            const now = new Date();
            const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
            const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

            const revenueData = await revenueAnalytics.calculateMonthlyRevenue(lastMonth, year);

            // Get previous month for comparison
            const prevMonth = lastMonth === 1 ? 12 : lastMonth - 1;
            const prevYear = lastMonth === 1 ? year - 1 : year;
            const prevMonthData = await revenueAnalytics.calculateMonthlyRevenue(prevMonth, prevYear);

            // Calculate variance
            const prevRevenue = parseFloat(prevMonthData.revenue_amount || 0);
            const currRevenue = parseFloat(revenueData.revenue_amount || 0);
            let variancePercent = 0;

            if (prevRevenue > 0) {
                variancePercent = ((currRevenue - prevRevenue) / prevRevenue) * 100;
            }

            const isAnomaly = Math.abs(variancePercent / 100) > 0.30;

            const monthStart = new Date(year, lastMonth - 1, 1);
            const monthEnd = new Date(year, lastMonth, 0, 23, 59, 59, 999);

            await revenueAnalytics.upsertRevenueRecord({
                record_type: 'monthly',
                reference_id: null,
                revenue_amount: revenueData.revenue_amount,
                order_count: revenueData.order_count,
                period_start: monthStart,
                period_end: monthEnd,
                variance_percent: parseFloat(variancePercent.toFixed(2)),
                is_anomaly: isAnomaly,
                metadata: {
                    avg_order_value: revenueData.avg_order_value
                }
            });

            logger.info(`Monthly aggregation complete: $${revenueData.revenue_amount}`);
        } catch (error) {
            logger.error('Error in monthly revenue aggregation:', error);
        }
    }

    /**
     * Run aggregation manually (for testing)
     */
    async runManual(type = 'daily') {
        logger.info(`Running manual ${type} aggregation...`);

        switch (type) {
            case 'daily':
                await this.aggregateDailyRevenue();
                break;
            case 'weekly':
                await this.aggregateWeeklyRevenue();
                break;
            case 'monthly':
                await this.aggregateMonthlyRevenue();
                break;
            default:
                logger.error(`Unknown aggregation type: ${type}`);
        }
    }
}

module.exports = new RevenueAggregationJobs();
