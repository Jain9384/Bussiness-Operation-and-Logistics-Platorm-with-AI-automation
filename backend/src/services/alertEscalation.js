const { Alert, RiskRecord } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Alert Escalation Service
 * Manages escalation workflow for unacknowledged alerts
 * 
 * Escalation Policy:
 * - High severity: Escalate after 1 hour
 * - Medium severity: Escalate after 4 hours
 * - Low severity: Escalate after 24 hours
 * 
 * Safeguard: Stop escalation once acknowledged
 * Resume only if risk worsens
 */

class AlertEscalationService {
    constructor() {
        // Escalation policy (time in milliseconds)
        this.escalationPolicy = {
            critical: {
                threshold: 3600000,  // 1 hour
                maxLevel: 3
            },
            high: {
                threshold: 3600000,  // 1 hour
                maxLevel: 3
            },
            medium: {
                threshold: 14400000, // 4 hours
                maxLevel: 2
            },
            low: {
                threshold: 86400000, // 24 hours
                maxLevel: 1
            },
            info: {
                threshold: 86400000, // 24 hours
                maxLevel: 1
            }
        };
    }

    /**
     * Check and escalate unacknowledged alerts
     */
    async checkAndEscalate() {
        try {
            logger.info('Checking for alerts needing escalation...');

            const unacknowledged = await Alert.findAll({
                where: {
                    status: 'active',
                    acknowledged_at: null
                }
            });

            let escalated = 0;

            for (const alert of unacknowledged) {
                const policy = this.getEscalationPolicy(alert.severity);
                const timeSinceCreated = Date.now() - new Date(alert.created_at).getTime();

                // Check if alert needs escalation
                if (timeSinceCreated > policy.threshold &&
                    alert.escalation_level < policy.maxLevel) {

                    await this.escalateAlert(alert);
                    escalated++;
                }
            }

            logger.info(`Escalated ${escalated} alerts`);
            return escalated;
        } catch (error) {
            logger.error('Error in escalation check:', error);
            return 0;
        }
    }

    /**
     * Escalate an alert
     */
    async escalateAlert(alert) {
        try {
            alert.escalation_level += 1;
            alert.escalated_at = new Date();
            await alert.save();

            logger.warn(`Alert ${alert.alert_id} escalated to level ${alert.escalation_level}`);

            // Send escalation notifications
            await this.sendEscalationNotifications(alert);

            return alert;
        } catch (error) {
            logger.error(`Error escalating alert ${alert.alert_id}:`, error);
            throw error;
        }
    }

    /**
     * Send escalation notifications
     */
    async sendEscalationNotifications(alert) {
        try {
            const emailService = require('./emailService');
            const smsService = require('./smsService');
            const { User } = require('../models');

            // Get assigned user or admin users
            let recipients = [];

            if (alert.assigned_to) {
                const assignedUser = await User.findByPk(alert.assigned_to);
                if (assignedUser) recipients.push(assignedUser);
            }

            // Also notify admins for critical/high severity
            if (['critical', 'high'].includes(alert.severity)) {
                const { Op } = require('sequelize');
                const admins = await User.findAll({
                    where: {
                        role: { [Op.in]: ['admin', 'manager'] }
                    }
                });
                recipients = [...recipients, ...admins];
            }

            // Remove duplicates
            recipients = [...new Map(recipients.map(u => [u.user_id, u])).values()];

            // Send email notifications
            for (const user of recipients) {
                try {
                    const emailSubject = `🚨 ESCALATED: ${alert.title} (Level ${alert.escalation_level})`;
                    const emailBody = `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <div style="background-color: #dc3545; color: white; padding: 20px; border-radius: 5px 5px 0 0;">
                                <h2 style="margin: 0;">⚠️ Alert Escalated</h2>
                            </div>
                            <div style="padding: 20px; background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 0 0 5px 5px;">
                                <p><strong>Alert:</strong> ${alert.title}</p>
                                <p><strong>Severity:</strong> <span style="color: #dc3545; font-weight: bold;">${alert.severity.toUpperCase()}</span></p>
                                <p><strong>Escalation Level:</strong> ${alert.escalation_level}</p>
                                <p><strong>Risk Score:</strong> ${alert.risk_score || 'N/A'}/10</p>
                                <p><strong>Message:</strong> ${alert.message || 'No additional details'}</p>
                                <p><strong>Created:</strong> ${new Date(alert.created_at).toLocaleString()}</p>
                                <div style="margin-top: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107;">
                                    <p style="margin: 0; color: #856404;">
                                        <strong>⏰ Action Required:</strong> This alert has been escalated due to lack of acknowledgment. 
                                        Please review and take action immediately.
                                    </p>
                                </div>
                                <div style="margin-top: 20px; text-align: center;">
                                    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/risk-dashboard" 
                                       style="display: inline-block; padding: 12px 30px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                                        View Alert Dashboard
                                    </a>
                                </div>
                            </div>
                        </div>
                    `;

                    await emailService.sendEmail({
                        to: user.email,
                        subject: emailSubject,
                        template: 'generic',
                        context: { body: emailBody }
                    });

                    logger.info(`Escalation email sent to ${user.email} for alert ${alert.alert_id}`);

                    // Send SMS for critical alerts if user has phone
                    if (alert.severity === 'critical' && user.phone) {
                        const smsMessage = `CRITICAL ALERT ESCALATED (Level ${alert.escalation_level}): ${alert.title}. View dashboard: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/risk-dashboard`;
                        await smsService.sendSMS(user.phone, smsMessage);
                        logger.info(`Escalation SMS sent to ${user.phone} for alert ${alert.alert_id}`);
                    }
                } catch (error) {
                    logger.error(`Failed to send escalation notification to ${user.email}:`, error);
                }
            }

            return true;
        } catch (error) {
            logger.error('Error sending escalation notifications:', error);
            return false;
        }
    }

    /**
     * Get escalation policy for severity
     */
    getEscalationPolicy(severity) {
        return this.escalationPolicy[severity] || this.escalationPolicy.medium;
    }

    /**
     * Acknowledge alert (stops escalation)
     */
    async acknowledgeAlert(alertId, userId) {
        try {
            const alert = await Alert.findByPk(alertId);

            if (!alert) {
                throw new Error(`Alert ${alertId} not found`);
            }

            if (alert.status === 'acknowledged') {
                logger.info(`Alert ${alertId} already acknowledged`);
                return alert;
            }

            alert.status = 'acknowledged';
            alert.acknowledged_at = new Date();
            alert.acknowledged_by = userId;
            await alert.save();

            logger.info(`Alert ${alertId} acknowledged by user ${userId}`);
            return alert;
        } catch (error) {
            logger.error(`Error acknowledging alert ${alertId}:`, error);
            throw error;
        }
    }

    /**
     * Resolve alert
     */
    async resolveAlert(alertId, userId) {
        try {
            const alert = await Alert.findByPk(alertId);

            if (!alert) {
                throw new Error(`Alert ${alertId} not found`);
            }

            alert.status = 'resolved';
            alert.resolved_at = new Date();

            // Also acknowledge if not already
            if (!alert.acknowledged_at) {
                alert.acknowledged_at = new Date();
                alert.acknowledged_by = userId;
            }

            await alert.save();

            // Also resolve associated risk if exists
            if (alert.risk_id) {
                const risk = await RiskRecord.findByPk(alert.risk_id);
                if (risk && risk.status !== 'resolved') {
                    risk.status = 'resolved';
                    risk.resolved_at = new Date();
                    await risk.save();
                    logger.info(`Associated risk ${alert.risk_id} resolved`);
                }
            }

            logger.info(`Alert ${alertId} resolved by user ${userId}`);
            return alert;
        } catch (error) {
            logger.error(`Error resolving alert ${alertId}:`, error);
            throw error;
        }
    }

    /**
     * Get unacknowledged alerts
     */
    async getUnacknowledgedAlerts(severity = null) {
        const where = {
            status: 'active',
            acknowledged_at: null
        };

        if (severity) {
            where.severity = severity;
        }

        return await Alert.findAll({
            where,
            order: [
                ['risk_score', 'DESC'],
                ['created_at', 'ASC']
            ]
        });
    }

    /**
     * Get escalated alerts
     */
    async getEscalatedAlerts() {
        return await Alert.findAll({
            where: {
                escalation_level: { [Op.gt]: 0 },
                status: { [Op.in]: ['active', 'acknowledged'] }
            },
            order: [
                ['escalation_level', 'DESC'],
                ['risk_score', 'DESC']
            ]
        });
    }

    /**
     * Check if risk has worsened (for re-escalation)
     */
    async checkRiskWorsening(riskId) {
        try {
            const risk = await RiskRecord.findByPk(riskId);

            if (!risk) return false;

            // Get previous risk score from history
            const previousRisks = await RiskRecord.findAll({
                where: {
                    reference_id: risk.reference_id,
                    reference_type: risk.reference_type,
                    risk_type: risk.risk_type,
                    risk_id: { [Op.lt]: risk.risk_id }
                },
                order: [['detected_at', 'DESC']],
                limit: 1
            });

            if (previousRisks.length === 0) return false;

            const previousScore = parseFloat(previousRisks[0].normalized_score);
            const currentScore = parseFloat(risk.normalized_score);

            // Risk has worsened if score increased by 2+ points
            return currentScore > previousScore + 2.0;
        } catch (error) {
            logger.error('Error checking risk worsening:', error);
            return false;
        }
    }
}

module.exports = new AlertEscalationService();
