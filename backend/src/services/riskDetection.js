const { sequelize, Order, Inventory, Cart, RiskRecord } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

/**
 * Risk Detection Service
 * Multi-factor risk analysis with intelligent scoring
 * 
 * Risk Types:
 * 1. Delivery Delays
 * 2. Inventory Shortages
 * 3. Revenue Decline
 * 4. Cart Abandonment
 * 5. Unusual Order Patterns
 */

class RiskDetectionService {
    constructor() {
        // Minimum revenue threshold to avoid noise
        this.MIN_REVENUE_THRESHOLD = 100;

        // Risk detection thresholds
        this.THRESHOLDS = {
            delivery_delay_days: 3,
            inventory_shortage_ratio: 1.0, // Below min_stock
            revenue_decline_percent: 10,
            cart_abandonment_rate: 50,
            cart_abandonment_rate: 50,
            unusual_orders_zscore: 2,
            cancellation_rate_percent: 20 // Warning if >20% orders cancelled
        };
    }

    /**
     * Run all risk detection functions
     */
    async detectAllRisks(jobId = null) {
        const sourceJobId = jobId || `risk-scan-${uuidv4()}`;

        try {
            logger.info(`Starting risk detection scan: ${sourceJobId}`);

            const results = {
                delivery_delays: await this.detectDeliveryDelays(sourceJobId),
                inventory_shortages: await this.detectInventoryShortages(sourceJobId),
                revenue_decline: await this.detectRevenueDecline(sourceJobId),
                cart_abandonment: await this.detectCartAbandonment(sourceJobId),
                unusual_orders: await this.detectUnusualOrders(sourceJobId),
                cancellation_spikes: await this.detectCancellationSpikes(sourceJobId),
                high_risk_orders: await this.detectHighRiskOrders(sourceJobId)
            };

            const totalRisks = Object.values(results).reduce((sum, r) => sum + r.length, 0);
            logger.info(`Risk detection complete: ${totalRisks} risks detected`);

            return {
                job_id: sourceJobId,
                total_risks: totalRisks,
                results
            };
        } catch (error) {
            logger.error('Error in risk detection:', error);
            throw error;
        }
    }

    /**
     * 1. Detect Delivery Delays
     * Orders shipped but not delivered in 3+ days
     */
    async detectDeliveryDelays(sourceJobId) {
        try {
            const threshold = this.THRESHOLDS.delivery_delay_days;
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - threshold);

            const delayedOrders = await Order.findAll({
                where: {
                    status: 'shipped',
                    shipped_date: { [Op.lte]: cutoffDate },
                    delivered_date: null
                }
            });

            const risks = [];

            for (const order of delayedOrders) {
                const daysDelayed = this.daysBetween(new Date(order.shipped_date), new Date());

                // Raw score: 2 points per day over threshold
                const rawScore = (daysDelayed - threshold) * 2;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'delivery_delay',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: order.order_id,
                    reference_type: 'order',
                    risk_factors: {
                        days_delayed: daysDelayed,
                        shipped_date: order.shipped_date,
                        expected_delivery: this.addDays(new Date(order.shipped_date), threshold)
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                risks.push(risk);
            }

            logger.info(`Detected ${risks.length} delivery delay risks`);
            return risks;
        } catch (error) {
            logger.error('Error detecting delivery delays:', error);
            return [];
        }
    }

    /**
     * 2. Detect Inventory Shortages
     * Products below minimum stock level
     */
    async detectInventoryShortages(sourceJobId) {
        try {
            const products = await Inventory.findAll({
                where: {
                    current_stock: {
                        [Op.lte]: require('sequelize').literal('"min_stock"')
                    },
                    min_stock: { [Op.gt]: 0 }
                }
            });

            const risks = [];

            for (const product of products) {
                const stockRatio = product.current_stock / product.min_stock;

                // Raw score: (1 - ratio) * 10, capped at 10
                const rawScore = (1 - stockRatio) * 10;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'inventory_shortage',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: product.inventory_id,
                    reference_type: 'product',
                    risk_factors: {
                        product_name: product.product_name,
                        sku: product.sku,
                        current_stock: product.current_stock,
                        min_stock: product.min_stock,
                        shortage_ratio: 1 - stockRatio,
                        shortage_units: product.min_stock - product.current_stock
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                risks.push(risk);
            }

            logger.info(`Detected ${risks.length} inventory shortage risks`);
            return risks;
        } catch (error) {
            logger.error('Error detecting inventory shortages:', error);
            return [];
        }
    }

    /**
     * 3. Detect Revenue Decline
     * Week-over-week revenue comparison
     */
    async detectRevenueDecline(sourceJobId) {
        try {
            const currentWeek = await this.calculateWeeklyRevenue(0);
            const lastWeek = await this.calculateWeeklyRevenue(1);

            // Guard: Avoid noise when revenue is very low
            if (lastWeek < this.MIN_REVENUE_THRESHOLD) {
                logger.info('Revenue below threshold, skipping decline detection');
                return [];
            }

            const declinePercent = ((lastWeek - currentWeek) / lastWeek) * 100;

            // Only create risk if decline exceeds threshold
            if (declinePercent > this.THRESHOLDS.revenue_decline_percent) {
                // Raw score: 1 point per 5% decline
                const rawScore = declinePercent / 5;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'revenue_decline',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: null,
                    reference_type: 'system',
                    risk_factors: {
                        current_week_revenue: parseFloat(currentWeek.toFixed(2)),
                        last_week_revenue: parseFloat(lastWeek.toFixed(2)),
                        decline_percent: parseFloat(declinePercent.toFixed(2)),
                        decline_amount: parseFloat((lastWeek - currentWeek).toFixed(2))
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                logger.info(`Detected revenue decline risk: ${declinePercent.toFixed(1)}%`);
                return [risk];
            }

            return [];
        } catch (error) {
            logger.error('Error detecting revenue decline:', error);
            return [];
        }
    }

    /**
     * 4. Detect Cart Abandonment
     * High abandonment rate in last 24 hours
     */
    async detectCartAbandonment(sourceJobId) {
        try {
            const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const totalCarts = await Cart.count({
                where: { created_at: { [Op.gte]: last24Hours } }
            });

            if (totalCarts === 0) {
                logger.info('No carts in last 24 hours');
                return [];
            }

            const abandonedCarts = await Cart.count({
                where: {
                    created_at: { [Op.gte]: last24Hours },
                    status: 'abandoned'
                }
            });

            const abandonmentRate = (abandonedCarts / totalCarts) * 100;

            // Only create risk if rate exceeds threshold
            if (abandonmentRate > this.THRESHOLDS.cart_abandonment_rate) {
                // Raw score: (rate - 50) / 5, normalized
                const rawScore = (abandonmentRate - 50) / 5;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'cart_abandonment',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: null,
                    reference_type: 'system',
                    risk_factors: {
                        total_carts: totalCarts,
                        abandoned_carts: abandonedCarts,
                        abandonment_rate: parseFloat(abandonmentRate.toFixed(2)),
                        time_window: '24 hours'
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                logger.info(`Detected cart abandonment risk: ${abandonmentRate.toFixed(1)}%`);
                return [risk];
            }

            return [];
        } catch (error) {
            logger.error('Error detecting cart abandonment:', error);
            return [];
        }
    }

    /**
     * 5. Detect Unusual Order Patterns
     * Statistical anomaly detection using Z-scores
     */
    async detectUnusualOrders(sourceJobId) {
        try {
            // Get average daily orders for last 30 days
            const avgOrders = await this.calculateAverageDailyOrders(30);
            const todayOrders = await this.getTodayOrderCount();

            if (avgOrders === 0) {
                logger.info('No historical order data');
                return [];
            }

            // Calculate standard deviation
            const stdDev = await this.calculateOrderStdDev(30);

            if (stdDev === 0) {
                logger.info('Zero standard deviation in orders');
                return [];
            }

            // Z-score for anomaly detection
            const zScore = Math.abs((todayOrders - avgOrders) / stdDev);

            // Only create risk if Z-score exceeds threshold
            if (zScore > this.THRESHOLDS.unusual_orders_zscore) {
                // Raw score: Z-score itself
                const rawScore = zScore;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const direction = todayOrders > avgOrders ? 'spike' : 'drop';

                const risk = await RiskRecord.create({
                    risk_type: 'unusual_orders',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: null,
                    reference_type: 'system',
                    risk_factors: {
                        today_orders: todayOrders,
                        average_orders: parseFloat(avgOrders.toFixed(2)),
                        std_dev: parseFloat(stdDev.toFixed(2)),
                        z_score: parseFloat(zScore.toFixed(2)),
                        direction,
                        deviation_percent: parseFloat(((todayOrders - avgOrders) / avgOrders * 100).toFixed(2))
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                logger.info(`Detected unusual order pattern: ${direction} (Z=${zScore.toFixed(2)})`);
                return [risk];
            }

            return [];
        } catch (error) {
            logger.error('Error detecting unusual orders:', error);
            return [];
        }
    }

    /**
     * 7. Detect Cancellation Spikes
     * High rate of order cancellations in last 24 hours
     */
    async detectCancellationSpikes(sourceJobId) {
        try {
            const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const totalOrders = await Order.count({
                where: { created_at: { [Op.gte]: last24Hours } }
            });

            if (totalOrders < 5) return []; // Too few orders to judge

            const cancelledOrders = await Order.count({
                where: {
                    created_at: { [Op.gte]: last24Hours },
                    status: 'cancelled'
                }
            });

            const cancellationRate = (cancelledOrders / totalOrders) * 100;

            if (cancellationRate > this.THRESHOLDS.cancellation_rate_percent) {
                // Raw score: (rate - 20) / 2
                const rawScore = (cancellationRate - 20) / 2;
                const normalizedScore = Math.min(10, Math.max(0, rawScore));
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'cancellation_spike',
                    raw_score: rawScore,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: null,
                    reference_type: 'system',
                    risk_factors: {
                        total_orders_24h: totalOrders,
                        cancelled_orders: cancelledOrders,
                        cancellation_rate: parseFloat(cancellationRate.toFixed(1))
                    },
                    source_job_id: sourceJobId,
                    status: 'active',
                    is_advisory: true
                });

                logger.info(`Detected cancellation spike: ${cancellationRate.toFixed(1)}%`);
                return [risk];
            }

            return [];
        } catch (error) {
            logger.error('Error detecting cancellation spikes:', error);
            return [];
        }
    }
    /**
     * 7. Detect High Risk Orders
     * Explicitly flagged orders with high risk scores
     */
    async detectHighRiskOrders(sourceJobId, userId = null) {
        logger.debug(`Starting high risk order detection...`);
        try {
            const highRiskOrders = await Order.findAll({
                where: {
                    risk_score: { [Op.gte]: 1.0 },
                    status: { [Op.notIn]: ['delivered', 'cancelled'] }
                }
            });

            const risks = [];
            const { getIO } = require('../websocket');
            let io;
            try {
                io = getIO();
            } catch (e) {
                // Socket not initialized yet, skip broadcast
            }

            for (const order of highRiskOrders) {
                // Check if risk already exists and is active
                const existingRisk = await RiskRecord.findOne({
                    where: {
                        risk_type: 'high_risk_order',
                        reference_id: order.order_id,
                        status: 'active'
                    }
                });

                if (existingRisk) continue;

                const normalizedScore = order.risk_score;
                const severity = RiskRecord.classifySeverity(normalizedScore);

                const risk = await RiskRecord.create({
                    risk_type: 'high_risk_order',
                    raw_score: order.risk_score,
                    normalized_score: normalizedScore,
                    severity,
                    reference_id: order.order_id,
                    reference_type: 'order',
                    risk_factors: order.risk_factors || {},
                    source_job_id: sourceJobId,
                    user_id: userId,
                    status: 'active',
                    is_advisory: true
                });

                // Emit real-time event
                if (io) {
                    io.emit('new_risk', {
                        ...risk.toJSON(),
                        order_number: order.order_number
                    });
                }

                risks.push(risk);
            }

            logger.info(`Detected ${risks.length} new high risk orders`);
            return risks;
        } catch (error) {
            logger.error('Error detecting high risk orders:', error);
            return [];
        }
    }


    /**
     * Helper: Calculate weekly revenue
     */
    async calculateWeeklyRevenue(weeksAgo = 0) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() - (weeksAgo * 7));

        const startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - 7);

        const result = await Order.findAll({
            attributes: [
                [sequelize.fn('SUM', sequelize.col('revenue_amount')), 'total_revenue']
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

        return parseFloat(result[0]?.total_revenue || 0);
    }

    /**
     * Helper: Calculate average daily orders
     */
    async calculateAverageDailyOrders(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const totalOrders = await Order.count({
            where: {
                created_at: { [Op.gte]: startDate },
                status: { [Op.notIn]: ['cancelled', 'failed'] }
            }
        });

        return totalOrders / days;
    }

    /**
     * Helper: Get today's order count
     */
    async getTodayOrderCount() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return await Order.count({
            where: {
                created_at: { [Op.gte]: today },
                status: { [Op.notIn]: ['cancelled', 'failed'] }
            }
        });
    }

    /**
     * Helper: Calculate standard deviation of daily orders
     */
    async calculateOrderStdDev(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get daily order counts
        const dailyCounts = await Order.findAll({
            attributes: [
                [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
                [sequelize.fn('COUNT', sequelize.col('order_id')), 'count']
            ],
            where: {
                created_at: { [Op.gte]: startDate },
                status: { [Op.notIn]: ['cancelled', 'failed'] }
            },
            group: [sequelize.fn('DATE', sequelize.col('created_at'))],
            raw: true
        });

        const counts = dailyCounts.map(d => parseInt(d.count));

        if (counts.length === 0) return 0;

        const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
        const variance = counts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / counts.length;

        return Math.sqrt(variance);
    }

    /**
     * Helper: Days between two dates
     */
    daysBetween(date1, date2) {
        const oneDay = 24 * 60 * 60 * 1000;
        return Math.round(Math.abs((date2 - date1) / oneDay));
    }

    /**
     * Helper: Add days to date
     */
    addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    /**
     * Get active risks
     */
    async getActiveRisks(filters = {}) {
        const where = { status: 'active' };

        if (filters.risk_type) {
            where.risk_type = filters.risk_type;
        }

        if (filters.severity) {
            where.severity = filters.severity;
        }

        if (filters.min_score) {
            where.normalized_score = { [Op.gte]: filters.min_score };
        }

        return await RiskRecord.findAll({
            where,
            order: [['normalized_score', 'DESC'], ['detected_at', 'DESC']]
        });
    }

    /**
     * Resolve a risk
     */
    async resolveRisk(riskId) {
        const risk = await RiskRecord.findByPk(riskId);

        if (!risk) {
            throw new Error(`Risk ${riskId} not found`);
        }

        risk.status = 'resolved';
        risk.resolved_at = new Date();
        await risk.save();

        logger.info(`Risk ${riskId} resolved`);
        return risk;
    }

    /**
     * 6. Assess Transaction Risk (Real-time)
     * Evaluate a cart before checkout
     */
    async assessTransactionRisk(cart, userId) {
        try {
            let riskScore = 0;
            const riskFactors = [];
            let totalValue = 0;

            // 1. Calculate Total Value & High Value Check
            for (const item of cart.items) {
                const price = parseFloat(item.unit_price || item.inventory_item?.price || 0);
                totalValue += price * item.quantity;
            }

            if (totalValue > 5000) {
                riskScore += 30;
                riskFactors.push(`High Value Order ($${totalValue.toFixed(2)})`);
            } else if (totalValue > 1000) {
                riskScore += 10;
            }

            // 2. Bulk Quantity & Stock Depletion Check
            for (const item of cart.items) {
                const stock = item.inventory_item?.current_stock || 0;
                const ratio = item.quantity / stock;

                // Bulk Warning
                if (ratio >= 0.5) {
                    riskScore += 20;
                    riskFactors.push(`Bulk Item: ${item.inventory_item?.product_name} (>50% of stock)`);
                }

                // Depletion Warning (leaving almost nothing active)
                if ((stock - item.quantity) < 5 && stock > 10) {
                    riskScore += 15;
                    riskFactors.push(`Depletion Risk: ${item.inventory_item?.product_name}`);
                }
            }

            // 3. User History Check (Placeholder)
            // In a real system, we'd check if user has successful past orders vs returns
            // if (user.trust_score < 50) riskScore += 20;

            const normalizedScore = Math.min(100, Math.max(0, riskScore));
            const severity = normalizedScore > 70 ? 'critical' : (normalizedScore > 40 ? 'high' : (normalizedScore > 20 ? 'medium' : 'low'));

            logger.info(`Transaction Risk Assessed: Score ${normalizedScore} (${severity}) - ${riskFactors.join(', ')}`);

            return {
                score: normalizedScore,
                severity,
                factors: riskFactors,
                is_blocked: severity === 'critical' // Optional blocking logic
            };

        } catch (error) {
            logger.error('Error assessing transaction risk:', error);
            // Default to low risk on error to prevent blocking sales unnecessarily
            return { score: 0, severity: 'low', factors: ['Error during assessment'] };
        }
    }
}

module.exports = new RiskDetectionService();
