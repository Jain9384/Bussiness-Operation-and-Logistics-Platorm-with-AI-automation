const customerNotificationService = require('../services/customerNotificationService');
const emailService = require('../services/emailService');
const logger = require('../utils/logger');

/**
 * Customer Notification Controller
 * Handles API requests for customer-facing notifications
 */

const customerNotificationController = {
    /**
     * Send order confirmation
     * POST /api/customer-notifications/order-confirmation
     */
    async sendOrderConfirmation(req, res) {
        try {
            const { userId, orderId, includeTracking } = req.body;

            if (!userId || !orderId) {
                return res.status(400).json({
                    success: false,
                    error: 'userId and orderId are required'
                });
            }

            const result = await customerNotificationService.sendOrderConfirmation({
                userId,
                orderId,
                includeTracking
            });

            res.status(200).json({
                success: true,
                message: 'Order confirmation sent',
                data: result
            });
        } catch (error) {
            logger.error('Error in sendOrderConfirmation:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    },

    /**
     * Send billing notification
     * POST /api/customer-notifications/billing
     */
    async sendBillingNotification(req, res) {
        try {
            const { userId, invoiceNumber, amount, paymentMethod, orderId, items } = req.body;

            if (!userId || !invoiceNumber || !amount || !paymentMethod) {
                return res.status(400).json({
                    success: false,
                    error: 'userId, invoiceNumber, amount, and paymentMethod are required'
                });
            }

            const result = await customerNotificationService.sendBillingNotification({
                userId,
                invoiceNumber,
                amount,
                paymentMethod,
                orderId,
                items: items || []
            });

            res.status(200).json({
                success: true,
                message: 'Billing notification sent',
                data: result
            });
        } catch (error) {
            logger.error('Error in sendBillingNotification:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    },

    /**
     * Send cart abandonment reminder
     * POST /api/customer-notifications/cart-abandonment
     */
    async sendCartAbandonmentReminder(req, res) {
        try {
            const { userId, discountCode, discountPercent, expiryHours } = req.body;

            if (!userId) {
                return res.status(400).json({
                    success: false,
                    error: 'userId is required'
                });
            }

            const result = await customerNotificationService.sendCartAbandonmentReminder({
                userId,
                discountCode,
                discountPercent: discountPercent || 10,
                expiryHours: expiryHours || 24
            });

            res.status(200).json({
                success: true,
                message: 'Cart abandonment reminder sent',
                data: result
            });
        } catch (error) {
            logger.error('Error in sendCartAbandonmentReminder:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    },

    /**
     * Send promotional campaign
     * POST /api/customer-notifications/promotional
     */
    async sendPromotionalCampaign(req, res) {
        try {
            const {
                recipients,
                campaignTitle,
                campaignSubtitle,
                message,
                products,
                promoCode,
                promoExpiry,
                offerText,
                ctaText,
                ctaUrl,
                features
            } = req.body;

            if (!recipients || !campaignTitle || !message) {
                return res.status(400).json({
                    success: false,
                    error: 'recipients, campaignTitle, and message are required'
                });
            }

            const result = await customerNotificationService.sendPromotionalCampaign({
                recipients,
                campaignTitle,
                campaignSubtitle: campaignSubtitle || '',
                message,
                products: products || [],
                promoCode,
                promoExpiry,
                offerText,
                ctaText: ctaText || 'Shop Now',
                ctaUrl,
                features: features || []
            });

            res.status(200).json({
                success: true,
                message: 'Promotional campaign sent',
                data: result
            });
        } catch (error) {
            logger.error('Error in sendPromotionalCampaign:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    },

    /**
     * Send delivery update
     * POST /api/customer-notifications/delivery-update
     */
    async sendDeliveryUpdate(req, res) {
        try {
            const { userId, orderId, status, trackingNumber, estimatedDelivery } = req.body;

            if (!userId || !orderId || !status) {
                return res.status(400).json({
                    success: false,
                    error: 'userId, orderId, and status are required'
                });
            }

            const result = await customerNotificationService.sendDeliveryUpdate({
                userId,
                orderId,
                status,
                trackingNumber,
                estimatedDelivery
            });

            res.status(200).json({
                success: true,
                message: 'Delivery update sent',
                data: result
            });
        } catch (error) {
            logger.error('Error in sendDeliveryUpdate:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    },
    /**
     * Verify SMTP connection
     * GET /api/customer-notifications/smtp-verify
     */
    async verifySMTP(req, res) {
        try {
            const isConnected = await emailService.verifyConnection();
            const smtpConfig = {
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.SMTP_PORT || '587'),
                secure: process.env.SMTP_SECURE === 'true',
                user: process.env.SMTP_USER || '(not set)',
                mode: process.env.SMTP_USER ? 'LIVE' : 'MOCK'
            };

            if (isConnected) {
                return res.status(200).json({
                    success: true,
                    message: '✅ SMTP connection verified successfully',
                    config: smtpConfig
                });
            } else {
                return res.status(500).json({
                    success: false,
                    message: '❌ SMTP connection failed — check credentials in .env',
                    config: smtpConfig
                });
            }
        } catch (error) {
            logger.error('Error in verifySMTP:', error);
            res.status(500).json({
                success: false,
                message: '❌ SMTP verification error',
                error: error.message
            });
        }
    },

    /**
     * Send a test email to verify the full email pipeline
     * POST /api/customer-notifications/smtp-test
     * body: { to: 'email@example.com' }
     */
    async sendTestEmail(req, res) {
        try {
            const { to } = req.body;
            if (!to) {
                return res.status(400).json({
                    success: false,
                    error: 'Recipient email address (to) is required'
                });
            }

            const nodemailer = require('nodemailer');
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.SMTP_PORT || '587'),
                secure: process.env.SMTP_SECURE === 'true',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASSWORD
                },
                tls: { rejectUnauthorized: false }
            });

            const info = await transporter.sendMail({
                from: process.env.EMAIL_FROM || `"Logistics Platform" <${process.env.SMTP_USER}>`,
                to,
                subject: '🧪 SMTP Test — Logistics Platform',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                        <h2 style="color: #4CAF50;">✅ SMTP is working!</h2>
                        <p>This is a test email from your <strong>Logistics Platform</strong>.</p>
                        <hr style="border: none; border-top: 1px solid #eee;" />
                        <p style="font-size: 12px; color: #888;">Sent at: ${new Date().toLocaleString()}</p>
                        <p style="font-size: 12px; color: #888;">SMTP Host: ${process.env.SMTP_HOST}</p>
                        <p style="font-size: 12px; color: #888;">SMTP User: ${process.env.SMTP_USER}</p>
                    </div>
                `
            });

            return res.status(200).json({
                success: true,
                message: `✅ Test email sent to ${to}`,
                messageId: info.messageId
            });
        } catch (error) {
            logger.error('Error in sendTestEmail:', error);
            res.status(500).json({
                success: false,
                message: '❌ Failed to send test email',
                error: error.message
            });
        }
    }
};

module.exports = customerNotificationController;
