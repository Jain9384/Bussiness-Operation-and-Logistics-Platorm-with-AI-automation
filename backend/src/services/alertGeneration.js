const { Alert, RiskRecord } = require('../models');
const logger = require('../utils/logger');

/**
 * Alert Generation Service
 * Automatically creates alerts from detected risks
 */

class AlertGenerationService {
    constructor() {
        // Alert message templates
        this.messageTemplates = {
            delivery_delay: (factors) => ({
                title: `⚠️ Delivery Delay Detected`,
                message: `Order has been in transit for ${factors.days_delayed} days (expected delivery: ${new Date(factors.expected_delivery).toLocaleDateString()}). Immediate attention required.`
            }),

            inventory_shortage: (factors) => ({
                title: `📦 Critical Stock Alert: ${factors.product_name}`,
                message: `${factors.product_name} (SKU: ${factors.sku}) is at ${factors.current_stock} units, ${factors.shortage_ratio * 100}% below minimum stock level (${factors.min_stock} units). Restock needed.`
            }),

            revenue_decline: (factors) => ({
                title: `📉 Revenue Decline Alert`,
                message: `Revenue has declined by ${factors.decline_percent}% from last week ($${factors.last_week_revenue} → $${factors.current_week_revenue}). Decline amount: $${factors.decline_amount}.`
            }),

            cart_abandonment: (factors) => ({
                title: `🛒 High Cart Abandonment Rate`,
                message: `${factors.abandonment_rate}% of carts (${factors.abandoned_carts}/${factors.total_carts}) were abandoned in the last ${factors.time_window}. Review checkout flow and user experience.`
            }),

            unusual_orders: (factors) => ({
                title: `📊 Unusual Order Activity Detected`,
                message: `Order ${factors.direction} detected: ${factors.today_orders} orders today vs ${factors.average_orders} average (${factors.deviation_percent}% deviation, Z-score: ${factors.z_score}). Investigate for fraud or system issues.`
            })
        };
    }

    /**
     * Generate alert from risk record
     */
    async generateAlertFromRisk(risk) {
        try {
            const severity = this.mapSeverityToAlertSeverity(risk.severity);
            const { title, message } = this.createAlertMessage(risk);

            const alert = await Alert.create({
                alert_type: 'risk',
                severity,
                title,
                message,
                risk_id: risk.risk_id,
                risk_score: risk.normalized_score,
                status: 'active',
                escalation_level: 0,
                metadata: {
                    risk_type: risk.risk_type,
                    risk_factors: risk.risk_factors,
                    source_job_id: risk.source_job_id,
                    generated_at: new Date()
                }
            });

            // Emit real-time updates
            try {
                const { emitAnalyticsUpdate, getIO } = require('../websocket');
                const io = getIO();
                if (io) {
                    io.emit('new_risk', {
                        risk_id: alert.alert_id,
                        title: alert.title,
                        description: alert.message,
                        severity: alert.severity,
                        status: alert.status,
                        created_at: alert.created_at,
                        timestamp: Date.now()
                    });
                }
                await emitAnalyticsUpdate('operational_intelligence');
            } catch (wsError) {
                logger.error('Failed to emit risk alert via WebSocket:', wsError.message);
            }

            logger.info(`Alert ${alert.alert_id} generated from risk ${risk.risk_id}`);
            return alert;
        } catch (error) {
            logger.error(`Error generating alert from risk ${risk.risk_id}:`, error);
            throw error;
        }
    }

    /**
     * Generate alerts for all active unalerted risks
     */
    async generateAlertsForActiveRisks() {
        try {
            // Find active risks without alerts
            const risks = await RiskRecord.findAll({
                where: { status: 'active' },
                include: [{
                    model: Alert,
                    as: 'alerts',
                    required: false
                }]
            });

            const unaleratedRisks = risks.filter(r => !r.alerts || r.alerts.length === 0);

            const alerts = [];
            for (const risk of unaleratedRisks) {
                const alert = await this.generateAlertFromRisk(risk);
                alerts.push(alert);
            }

            logger.info(`Generated ${alerts.length} alerts from active risks`);
            return alerts;
        } catch (error) {
            logger.error('Error generating alerts for active risks:', error);
            return [];
        }
    }

    /**
     * Create alert message from risk
     */
    createAlertMessage(risk) {
        const template = this.messageTemplates[risk.risk_type];

        if (!template) {
            return {
                title: `Risk Detected: ${risk.risk_type}`,
                message: `A ${risk.severity} severity risk has been detected. Score: ${risk.normalized_score}/10`
            };
        }

        return template(risk.risk_factors);
    }

    /**
     * Map risk severity to alert severity
     */
    mapSeverityToAlertSeverity(riskSeverity) {
        const mapping = {
            low: 'low',
            medium: 'medium',
            high: 'critical'
        };
        return mapping[riskSeverity] || 'medium';
    }

    /**
     * Determine alert priority from risk score
     */
    determineAlertPriority(riskScore) {
        if (riskScore >= 7.0) return 'critical';
        if (riskScore >= 4.0) return 'high';
        return 'medium';
    }

    /**
     * Assign alert recipients based on severity
     */
    assignAlertRecipients(severity) {
        // In production, this would query user roles/permissions
        const recipients = {
            critical: ['admin', 'operations_manager', 'warehouse_manager'],
            high: ['operations_manager', 'warehouse_manager'],
            medium: ['warehouse_manager'],
            low: ['warehouse_staff']
        };

        return recipients[severity] || ['warehouse_staff'];
    }
}

module.exports = new AlertGenerationService();
