const emailService = require('./emailService');
const smsService = require('./smsService');
const { User, Order, Cart, Inventory } = require('../models');
const logger = require('../utils/logger');

/**
 * Customer Notification Service
 * Centralized service for customer-facing notifications
 * 
 * Supports:
 * - Order confirmations
 * - Billing notifications
 * - Promotional campaigns
 * - Cart abandonment reminders
 * - Delivery updates
 */

class CustomerNotificationService {
    constructor() {
        this.enableSMS = process.env.ENABLE_SMS === 'true';

        if (!this.enableSMS) {
            logger.info('SMS notifications disabled - email-only mode');
        }
    }

    /**
     * Send order confirmation notification
     */
    async sendOrderConfirmation({ userId, orderId, includeTracking = true }) {
        try {
            // Get user and order details
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error(`User ${userId} not found`);
            }

            const order = await Order.findByPk(orderId);
            if (!order) {
                throw new Error(`Order ${orderId} not found`);
            }

            // Parse order items
            const items = order.items || [];

            // Calculate estimated delivery (5-7 business days)
            const estimatedDelivery = new Date();
            estimatedDelivery.setDate(estimatedDelivery.getDate() + 6);

            // Prepare email context
            const emailContext = {
                customerName: user.full_name || user.email,
                orderNumber: order.order_number,
                orderDate: new Date(order.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }),
                estimatedDelivery: estimatedDelivery.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }),
                status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
                items: items.map(item => ({
                    name: item.product_name || item.name,
                    quantity: item.quantity,
                    price: parseFloat(item.unit_price || item.price || 0)
                })),
                totalAmount: parseFloat(order.revenue_amount || 0),
                trackingUrl: includeTracking ? `${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders/${order.order_id}` : null
            };

            // Send email
            await emailService.sendEmail({
                to: user.email,
                subject: `Order Confirmation - #${order.order_number}`,
                template: 'order-confirmation',
                context: emailContext
            });

            logger.info(`Order confirmation sent to ${user.email} for order ${order.order_number}`);

            // Send SMS if enabled and user has phone
            if (this.enableSMS && user.phone) {
                const smsMessage = `Order confirmed! #${order.order_number} - Total: $${emailContext.totalAmount.toFixed(2)}. Track: ${emailContext.trackingUrl}`;
                await smsService.sendSMS(user.phone, smsMessage);
            }

            return { success: true, email: user.email };
        } catch (error) {
            logger.error('Error sending order confirmation:', error);
            throw error;
        }
    }

    /**
     * Send billing notification
     */
    async sendBillingNotification({ userId, invoiceNumber, amount, paymentMethod, orderId = null, items = [] }) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error(`User ${userId} not found`);
            }

            const emailContext = {
                customerName: user.full_name || user.email,
                invoiceNumber,
                amount: parseFloat(amount),
                transactionDate: new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                paymentMethod,
                orderNumber: orderId ? (await Order.findByPk(orderId))?.order_number : null,
                items: items.map(item => ({
                    description: item.description,
                    amount: parseFloat(item.amount)
                })),
                invoiceUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/invoices/${invoiceNumber}`
            };

            await emailService.sendEmail({
                to: user.email,
                subject: `Payment Confirmation - Invoice #${invoiceNumber}`,
                template: 'billing-notification',
                context: emailContext
            });

            logger.info(`Billing notification sent to ${user.email} for invoice ${invoiceNumber}`);

            // Send SMS if enabled
            if (this.enableSMS && user.phone) {
                const smsMessage = `Payment confirmed! Invoice #${invoiceNumber} - Amount: $${amount.toFixed(2)}`;
                await smsService.sendSMS(user.phone, smsMessage);
            }

            return { success: true, email: user.email };
        } catch (error) {
            logger.error('Error sending billing notification:', error);
            throw error;
        }
    }

    /**
     * Send cart abandonment reminder
     */
    async sendCartAbandonmentReminder({ userId, discountCode = null, discountPercent = 10, expiryHours = 24 }) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error(`User ${userId} not found`);
            }

            // Get user's cart
            const cart = await Cart.findOne({
                where: { user_id: userId }
            });

            if (!cart || !cart.products || cart.products.length === 0) {
                logger.info(`No cart items found for user ${userId}`);
                return { success: false, reason: 'No cart items' };
            }

            // Calculate cart total
            const cartTotal = cart.products.reduce((sum, item) => {
                return sum + (parseFloat(item.price || 0) * (item.quantity || 1));
            }, 0);

            const emailContext = {
                customerName: user.full_name || user.email,
                cartItems: cart.products.map(item => ({
                    name: item.product_name || item.name,
                    quantity: item.quantity || 1,
                    price: parseFloat(item.price || 0),
                    imageUrl: item.image_url || null
                })),
                cartTotal,
                discountCode,
                discountPercent,
                expiryHours,
                checkoutUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout`,
                unsubscribeUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/preferences/notifications`
            };

            await emailService.sendEmail({
                to: user.email,
                subject: '🛒 You left something in your cart!',
                template: 'cart-abandonment',
                context: emailContext
            });

            logger.info(`Cart abandonment reminder sent to ${user.email}`);

            // Send SMS if enabled
            if (this.enableSMS && user.phone && discountCode) {
                const smsMessage = `Don't forget your cart! Use code ${discountCode} for ${discountPercent}% off. Shop now: ${emailContext.checkoutUrl}`;
                await smsService.sendSMS(user.phone, smsMessage);
            }

            return { success: true, email: user.email };
        } catch (error) {
            logger.error('Error sending cart abandonment reminder:', error);
            throw error;
        }
    }

    /**
     * Send promotional campaign
     */
    async sendPromotionalCampaign({
        recipients, // Array of user IDs or 'all'
        campaignTitle,
        campaignSubtitle,
        message,
        products = [],
        promoCode = null,
        promoExpiry = null,
        offerText = null,
        ctaText = 'Shop Now',
        ctaUrl,
        features = []
    }) {
        try {
            let users = [];

            if (recipients === 'all') {
                users = await User.findAll();
            } else if (Array.isArray(recipients)) {
                users = await User.findAll({
                    where: { user_id: recipients }
                });
            } else {
                throw new Error('Invalid recipients parameter');
            }

            const results = {
                sent: 0,
                failed: 0,
                errors: []
            };

            for (const user of users) {
                try {
                    const emailContext = {
                        customerName: user.full_name || user.email,
                        campaignTitle,
                        campaignSubtitle,
                        message,
                        products: products.map(p => ({
                            name: p.name,
                            price: parseFloat(p.price),
                            oldPrice: p.oldPrice ? parseFloat(p.oldPrice) : null,
                            discount: p.discount || null,
                            imageUrl: p.imageUrl || null
                        })),
                        promoCode,
                        promoExpiry,
                        offerText,
                        ctaText,
                        ctaUrl: ctaUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/shop`,
                        features,
                        unsubscribeUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/preferences/notifications`,
                        preferencesUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/preferences`
                    };

                    await emailService.sendEmail({
                        to: user.email,
                        subject: campaignTitle,
                        template: 'promotional-campaign',
                        context: emailContext
                    });

                    results.sent++;
                } catch (error) {
                    results.failed++;
                    results.errors.push({ userId: user.user_id, error: error.message });
                    logger.error(`Failed to send campaign to ${user.email}:`, error);
                }
            }

            logger.info(`Promotional campaign sent: ${results.sent} successful, ${results.failed} failed`);
            return results;
        } catch (error) {
            logger.error('Error sending promotional campaign:', error);
            throw error;
        }
    }

    /**
     * Send delivery update notification
     */
    async sendDeliveryUpdate({ userId, orderId, status, trackingNumber = null, estimatedDelivery = null }) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error(`User ${userId} not found`);
            }

            const order = await Order.findByPk(orderId);
            if (!order) {
                throw new Error(`Order ${orderId} not found`);
            }

            const statusMessages = {
                processing: 'Your order is being processed',
                shipped: 'Your order has been shipped! 📦',
                in_transit: 'Your order is on its way',
                out_for_delivery: 'Your order is out for delivery today! 🚚',
                delivered: 'Your order has been delivered! ✓'
            };

            const subject = statusMessages[status] || 'Order Status Update';
            const message = `Order #${order.order_number} - ${subject}`;

            // For now, use a simple text email (can create a template later)
            let emailBody = `
                <h2>${subject}</h2>
                <p>Hi ${user.full_name || user.email},</p>
                <p>${message}</p>
                <p><strong>Order Number:</strong> ${order.order_number}</p>
                ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
                ${estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${estimatedDelivery}</p>` : ''}
                <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders/${order.order_id}">Track Your Order</a></p>
            `;

            await emailService.sendEmail({
                to: user.email,
                subject,
                template: 'generic',
                context: { body: emailBody }
            });

            logger.info(`Delivery update sent to ${user.email} for order ${order.order_number}`);

            // Send SMS if enabled
            if (this.enableSMS && user.phone) {
                let smsMessage = `${message}`;
                if (trackingNumber) smsMessage += ` Tracking: ${trackingNumber}`;
                await smsService.sendSMS(user.phone, smsMessage);
            }

            return { success: true, email: user.email };
        } catch (error) {
            logger.error('Error sending delivery update:', error);
            throw error;
        }
    }
}

module.exports = new CustomerNotificationService();
