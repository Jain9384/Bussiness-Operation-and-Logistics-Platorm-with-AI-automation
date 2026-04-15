const { Inventory, RiskRecord, Order, User } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const notificationService = require('./notificationService');
const logger = require('../utils/logger');

/**
 * Notification Triggers
 * Automatic notification generation from system events
 * 
 * Categories:
 * - Inventory: Low stock, out of stock
 * - Risk: High/medium severity risks
 * - Revenue: ±30% variance anomalies
 * - System: Errors, updates
 */

class NotificationTriggers {
    /**
     * Check inventory levels and create notifications
     */
    async checkInventoryLevels() {
        try {
            const lowStockProducts = await Inventory.findAll({
                where: {
                    current_stock: { [Op.lte]: require('sequelize').literal('"min_stock"') }
                }
            });

            logger.info(`Found ${lowStockProducts.length} low stock products`);

            for (const product of lowStockProducts) {
                // Determine priority based on stock ratio
                const stockRatio = product.current_stock / product.min_stock;
                const priority = stockRatio === 0 ? 'critical' :
                    stockRatio < 0.5 ? 'high' : 'medium';

                const title = stockRatio === 0
                    ? '🚨 Out of Stock Alert'
                    : '⚠️ Low Stock Alert';

                const message = stockRatio === 0
                    ? `${product.product_name} is completely out of stock`
                    : `${product.product_name} is running low (${product.current_stock} units remaining)`;

                // Get warehouse staff
                const users = await User.findAll({
                    where: { role: 'warehouse' }
                });

                for (const user of users) {
                    await notificationService.createNotification({
                        userId: user.user_id,
                        category: 'inventory',
                        priority,
                        title,
                        message,
                        metadata: {
                            product_id: product.inventory_id,
                            product_name: product.product_name,
                            current_stock: product.current_stock,
                            min_stock: product.min_stock,
                            max_stock: product.max_stock,
                            sku: product.sku,
                            stock_ratio: stockRatio
                        }
                    });
                }
            }

            logger.info(`Inventory notifications created for ${lowStockProducts.length} products`);
            return lowStockProducts.length;
        } catch (error) {
            logger.error('Error checking inventory levels:', error);
            return 0;
        }
    }

    /**
     * Check for high-severity risks and create notifications
     */
    async checkRiskAlerts() {
        try {
            const highRisks = await RiskRecord.findAll({
                where: {
                    status: 'active',
                    severity: { [Op.in]: ['high', 'medium'] }
                }
            });

            logger.info(`Found ${highRisks.length} active high/medium risks`);

            for (const risk of highRisks) {
                const priority = risk.severity === 'high' ? 'high' : 'medium';

                const title = `🛡️ ${risk.severity.toUpperCase()} Risk Detected`;
                const message = `${risk.risk_type.replace(/_/g, ' ')} detected with score ${risk.normalized_score}/10`;

                // Get managers and admins
                const users = await User.findAll({
                    where: { role: { [Op.in]: ['admin', 'manager'] } }
                });

                for (const user of users) {
                    await notificationService.createNotification({
                        userId: user.user_id,
                        category: 'risk',
                        priority,
                        title,
                        message,
                        metadata: {
                            risk_id: risk.risk_id,
                            risk_type: risk.risk_type,
                            severity: risk.severity,
                            risk_score: risk.normalized_score,
                            raw_score: risk.raw_score,
                            risk_factors: risk.risk_factors,
                            detected_at: risk.detected_at
                        }
                    });
                }
            }

            logger.info(`Risk notifications created for ${highRisks.length} risks`);
            return highRisks.length;
        } catch (error) {
            logger.error('Error checking risk alerts:', error);
            return 0;
        }
    }

    /**
     * Check for revenue anomalies (±30% variance)
     */
    async checkRevenueAnomalies() {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            // Get today's revenue
            const dailyRevenue = await Order.sum('revenue_amount', {
                where: {
                    created_at: { [Op.gte]: today },
                    status: { [Op.notIn]: ['cancelled', 'failed'] }
                }
            }) || 0;

            // Get average daily revenue (last 30 days, excluding today)
            const thirtyDaysAgo = new Date(today);
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const totalRevenue = await Order.sum('revenue_amount', {
                where: {
                    created_at: { [Op.between]: [thirtyDaysAgo, today] },
                    status: { [Op.notIn]: ['cancelled', 'failed'] }
                }
            }) || 0;

            const avgRevenue = totalRevenue / 30;

            // Check for significant variance (±30%)
            if (avgRevenue === 0) {
                logger.info('No revenue data for anomaly detection');
                return 0;
            }

            const variance = ((dailyRevenue - avgRevenue) / avgRevenue) * 100;

            if (Math.abs(variance) > 30) {
                const priority = Math.abs(variance) > 50 ? 'high' : 'medium';

                const title = variance > 0
                    ? '📈 Revenue Spike Detected'
                    : '📉 Revenue Drop Detected';

                const message = `Daily revenue is ${Math.abs(variance).toFixed(1)}% ${variance > 0 ? 'above' : 'below'} the 30-day average`;

                // Get admins and managers
                const users = await User.findAll({
                    where: { role: { [Op.in]: ['admin', 'manager'] } }
                });

                for (const user of users) {
                    await notificationService.createNotification({
                        userId: user.user_id,
                        category: 'revenue',
                        priority,
                        title,
                        message,
                        metadata: {
                            current_value: dailyRevenue,
                            expected_value: avgRevenue,
                            variance: variance.toFixed(1),
                            direction: variance > 0 ? 'spike' : 'drop',
                            date: today.toISOString().split('T')[0]
                        }
                    });
                }

                logger.info(`Revenue anomaly notification created (${variance.toFixed(1)}% variance)`);
                return 1;
            }

            logger.info(`No revenue anomaly detected (${variance.toFixed(1)}% variance)`);
            return 0;
        } catch (error) {
            logger.error('Error checking revenue anomalies:', error);
            return 0;
        }
    }

    /**
     * Create system notification
     */
    async createSystemNotification(title, message, priority = 'medium', userRole = 'admin') {
        try {
            const users = await User.findAll({
                where: { role: userRole }
            });

            for (const user of users) {
                await notificationService.createNotification({
                    userId: user.user_id,
                    category: 'system',
                    priority,
                    title,
                    message,
                    metadata: {
                        timestamp: new Date()
                    }
                });
            }

            logger.info(`System notification created: ${title}`);
            return users.length;
        } catch (error) {
            logger.error('Error creating system notification:', error);
            return 0;
        }
    }

    /**
     * Run all checks
     */
    async runAllChecks() {
        logger.info('Running all notification checks...');

        const results = {
            inventory: await this.checkInventoryLevels(),
            risk: await this.checkRiskAlerts(),
            revenue: await this.checkRevenueAnomalies()
        };

        logger.info('Notification checks complete:', results);
        return results;
    }
}

module.exports = new NotificationTriggers();
