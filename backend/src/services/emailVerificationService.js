const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { EmailVerification, Order, Customer, AuditLog } = require('../config/database');
const emailService = require('./emailService');
const logger = require('../utils/logger');

class EmailVerificationService {
    /**
     * Generate a new verification token and send email
     * @param {Object} order - Order model instance
     */
    async initiateVerification(order) {
        try {
            const token = uuidv4();
            const tokenHash = this._hashToken(token);
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry

            // Create verification record
            await EmailVerification.create({
                order_id: order.order_id,
                token_hash: tokenHash,
                expires_at: expiresAt
            });

            // Fetch customer details for email
            const customer = await Customer.findByPk(order.customer_id);

            // Send email
            const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-order?token=${token}&orderId=${order.order_id}`;

            await emailService.sendEmail({
                to: customer.email,
                subject: `Action Required: Verify Your Order #${order.order_number}`,
                template: 'order-verification',
                context: {
                    customerName: `${customer.first_name} ${customer.last_name}`,
                    orderNumber: order.order_number,
                    totalAmount: `${order.currency} ${order.total_amount}`,
                    itemCount: order.items ? order.items.length : 0,
                    verificationUrl,
                    year: new Date().getFullYear(),
                    appName: 'Logistics AGI Platform'
                }
            });

            logger.info(`Verification initiated for Order #${order.order_id}`, { order_id: order.order_id });

            return { success: true };
        } catch (error) {
            logger.error('Failed to initiate verification:', error);
            throw error;
        }
    }

    /**
     * Validate verification token
     * @param {string} token - Raw token from URL
     * @param {number} orderId - Order ID from URL
     */
    async validateToken(token, orderId) {
        const tokenHash = this._hashToken(token);

        const verification = await EmailVerification.findOne({
            where: {
                order_id: orderId,
                token_hash: tokenHash
            }
        });

        if (!verification) {
            return { valid: false, reason: 'INVALID_TOKEN' };
        }

        if (new Date() > verification.expires_at) {
            return { valid: false, reason: 'EXPIRED' };
        }

        if (verification.verified_at) {
            return { valid: false, reason: 'ALREADY_VERIFIED' };
        }

        // Mark as verified
        verification.verified_at = new Date();
        await verification.save();

        return { valid: true };
    }

    _hashToken(token) {
        return crypto.createHash('sha256').update(token).digest('hex');
    }
}

module.exports = new EmailVerificationService();
