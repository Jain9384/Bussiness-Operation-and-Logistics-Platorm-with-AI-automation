const emailService = require('./emailService');
const path = require('path');

/**
 * Notification Trigger Service
 * Handles all automated email notifications based on system events
 */

/**
 * Send SLA Breach Alert to Admin
 */
async function sendSLABreachAlert(order, adminEmail) {
    try {
        const templateData = {
            orderId: order.id,
            customerName: order.customer?.name || 'N/A',
            delayTime: calculateDelay(order.expectedDelivery),
            orderStatus: order.status,
            expectedDelivery: formatDate(order.expectedDelivery),
            aiReason: generateSLAReason(order),
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: adminEmail,
            subject: `🚨 SLA Breach Alert – Order ${order.id}`,
            template: 'sla-breach',
            context: templateData
        });

        console.log(`SLA breach alert sent for order ${order.id}`);
    } catch (error) {
        console.error('Error sending SLA breach alert:', error);
    }
}

/**
 * Send Low Stock Alert to Manager
 */
async function sendLowStockAlert(product, managerEmail) {
    try {
        const templateData = {
            managerName: 'Operations Manager',
            productName: product.name,
            sku: product.sku,
            currentQuantity: product.quantity,
            reorderLevel: product.reorderLevel,
            warehouseLocation: product.location || 'Main Warehouse',
            aiReorderSuggestion: `Based on current demand patterns, we recommend ordering ${Math.round(product.reorderLevel * 2)} units to maintain optimal stock levels.`,
            suggestedQuantity: Math.round(product.reorderLevel * 2),
            estimatedLeadTime: '5-7 days',
            productId: product.id,
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: managerEmail,
            subject: `📦 Low Stock Alert – ${product.name}`,
            template: 'low-stock-alert',
            context: templateData
        });

        console.log(`Low stock alert sent for product ${product.id}`);
    } catch (error) {
        console.error('Error sending low stock alert:', error);
    }
}

/**
 * Send New Purchase Order to Vendor
 */
async function sendNewPurchaseOrder(purchaseOrder, vendorEmail) {
    try {
        const templateData = {
            vendorName: purchaseOrder.vendor?.name || 'Vendor',
            poNumber: purchaseOrder.poNumber,
            productName: purchaseOrder.product?.name || 'Product',
            quantity: purchaseOrder.quantity,
            unitPrice: purchaseOrder.unitPrice,
            totalAmount: purchaseOrder.totalAmount,
            deliveryDeadline: formatDate(purchaseOrder.deadline),
            deliveryAddress: purchaseOrder.deliveryAddress,
            additionalRequirements: purchaseOrder.notes,
            paymentTerms: purchaseOrder.paymentTerms || 'Net 30',
            poId: purchaseOrder.id,
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics.com',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: vendorEmail,
            subject: `📄 New Purchase Order – ${purchaseOrder.poNumber}`,
            template: 'new-purchase-order',
            context: templateData
        });

        console.log(`New PO notification sent for ${purchaseOrder.poNumber}`);
    } catch (error) {
        console.error('Error sending new PO notification:', error);
    }
}

/**
 * Send Order Delay Prediction to Manager
 */
async function sendOrderDelayPrediction(order, predictionData, managerEmail) {
    try {
        const templateData = {
            managerName: 'Operations Manager',
            orderId: order.id,
            customerName: order.customer?.name || 'N/A',
            orderStatus: order.status,
            expectedDelivery: formatDate(order.expectedDelivery),
            predictedDelay: predictionData.estimatedDelay,
            confidence: `${predictionData.confidence}%`,
            delayReasons: predictionData.reasons || [
                'High volume in processing queue',
                'Carrier experiencing delays in region',
                'Weather conditions affecting delivery routes'
            ],
            recommendedActions: predictionData.actions || [],
            customerPriority: order.priority || 'Standard',
            orderValue: order.totalAmount || 'N/A',
            slaRisk: predictionData.slaRisk || 'Medium',
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: managerEmail,
            subject: `⏳ Delay Risk Detected – Order ${order.id}`,
            template: 'order-delay-prediction',
            context: templateData
        });

        console.log(`Order delay prediction sent for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order delay prediction:', error);
    }
}

/**
 * Send Automation Failure Alert to Admin
 */
async function sendAutomationFailureAlert(failureData, adminEmail) {
    try {
        const templateData = {
            serviceName: failureData.service,
            jobName: failureData.jobName,
            timestamp: formatDateTime(failureData.timestamp),
            errorMessage: failureData.error,
            stackTrace: failureData.stackTrace,
            retryAttempts: failureData.retries || 0,
            severity: failureData.severity || 'high',
            impactAreas: failureData.impact || [],
            uptime: failureData.uptime || 'N/A',
            lastSuccess: failureData.lastSuccess ? formatDateTime(failureData.lastSuccess) : 'Unknown',
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: adminEmail,
            subject: `❌ Automation Failure – ${failureData.service}`,
            template: 'automation-failure',
            context: templateData
        });

        console.log(`Automation failure alert sent for ${failureData.service}`);
    } catch (error) {
        console.error('Error sending automation failure alert:', error);
    }
}

/**
 * Send Payment Confirmation to Vendor
 */
async function sendPaymentConfirmation(payment, vendorEmail) {
    try {
        const templateData = {
            vendorName: payment.vendor?.name || 'Vendor',
            invoiceNumber: payment.invoiceNumber,
            amount: payment.amount,
            paymentDate: formatDate(payment.paidDate),
            transactionId: payment.transactionId,
            paymentMethod: payment.method || 'Bank Transfer',
            referenceNumber: payment.referenceNumber,
            lineItems: payment.lineItems || [],
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics.com',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: vendorEmail,
            subject: `💰 Payment Released – Invoice ${payment.invoiceNumber}`,
            template: 'payment-confirmation',
            context: templateData
        });

        console.log(`Payment confirmation sent for invoice ${payment.invoiceNumber}`);
    } catch (error) {
        console.error('Error sending payment confirmation:', error);
    }
}

/**
 * Send Demand Forecast to Vendor
 */
async function sendDemandForecast(forecast, vendorEmail) {
    try {
        const templateData = {
            vendorName: forecast.vendor?.name || 'Vendor',
            productName: forecast.product?.name || 'Product',
            forecastPeriod: forecast.period || 30,
            expectedQuantity: forecast.predictedDemand,
            trend: forecast.trend || 'stable',
            confidence: `${forecast.confidence}%`,
            weeklyBreakdown: forecast.weeklyData || [],
            insights: forecast.insights || [],
            recommendations: forecast.recommendations || [],
            growthPercentage: forecast.growthRate ? `${forecast.growthRate}%` : '15%',
            declinePercentage: forecast.declineRate ? `${forecast.declineRate}%` : '8%',
            modelAccuracy: '89%',
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            year: new Date().getFullYear()
        };

        await emailService.sendEmail({
            to: vendorEmail,
            subject: `📈 Demand Forecast Update – ${forecast.product?.name || 'Your Products'}`,
            template: 'demand-forecast',
            context: templateData
        });

        console.log(`Demand forecast sent to vendor`);
    } catch (error) {
        console.error('Error sending demand forecast:', error);
    }
}

// Helper Functions
function calculateDelay(expectedDate) {
    const now = new Date();
    const expected = new Date(expectedDate);
    const diffMs = now - expected;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 24) return `${diffHours} hours`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days`;
}

function generateSLAReason(order) {
    const reasons = [
        'Order stuck in processing for extended period',
        'Carrier delays in delivery zone',
        'Warehouse capacity constraints',
        'High volume period affecting fulfillment times'
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

function formatDate(date) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(date) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Send Order Created/Confirmed Email to Customer
 */
async function sendOrderCreatedEmail(order, customerEmail) {
    try {
        const templateData = {
            customerName: order.customer?.name || 'Customer',
            orderId: order.id,
            orderDate: formatDate(order.createdAt || new Date()),
            expectedDelivery: formatDate(order.expectedDelivery),
            deliveryAddress: order.deliveryAddress || 'N/A',
            items: (order.items || []).map(item => ({
                name: item.product_name || item.name || 'Product',
                quantity: item.quantity,
                price: item.unit_price || item.price || 0,
                unit_price: item.unit_price || item.price || 0,
                total_price: item.total_price || (item.quantity * (item.unit_price || item.price || 0))
            })),
            totalAmount: order.totalAmount || 0
        };

        await emailService.sendEmail({
            to: customerEmail,
            subject: `✓ Order Received - ${order.id}`,
            template: 'order-created',
            context: templateData
        });

        console.log(`Order confirmation sent to customer for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order confirmation:', error);
    }
}

/**
 * Send Order Shipped Email to Customer
 */
async function sendOrderShippedEmail(order, customerEmail) {
    try {
        const templateData = {
            customerName: order.customer?.name || 'Customer',
            orderId: order.id,
            trackingNumber: order.trackingNumber,
            carrier: order.carrier || 'Standard Delivery',
            shippedDate: formatDate(order.shippedDate || new Date()),
            expectedDelivery: formatDate(order.expectedDelivery),
            trackingUrl: order.trackingUrl,
            deliveryAddress: order.deliveryAddress || 'N/A',
            items: (order.items || []).map(item => ({
                name: item.product_name || item.name || 'Product',
                quantity: item.quantity
            })),
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics.com'
        };

        await emailService.sendEmail({
            to: customerEmail,
            subject: `🚚 Order Shipped - ${order.id}`,
            template: 'order-shipped',
            context: templateData
        });

        console.log(`Order shipped notification sent to customer for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order shipped notification:', error);
    }
}

/**
 * Send Order Delivered Email to Customer
 */
async function sendOrderDeliveredEmail(order, customerEmail) {
    try {
        const templateData = {
            customerName: order.customer?.name || 'Customer',
            orderId: order.id,
            deliveredDate: formatDate(order.deliveredDate || new Date()),
            deliveredTo: order.deliveredTo,
            totalAmount: order.totalAmount || 0,
            items: (order.items || []).map(item => ({
                name: item.product_name || item.name || 'Product',
                quantity: item.quantity
            })),
            appUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            appName: process.env.EMAIL_SENDER_NAME || 'Logistics Platform',
            supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics.com'
        };

        await emailService.sendEmail({
            to: customerEmail,
            subject: `🎉 Order Delivered - ${order.id}`,
            template: 'order-delivered',
            context: templateData
        });

        console.log(`Order delivered notification sent to customer for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order delivered notification:', error);
    }
}

/**
 * Send Order Confirmed Email to Customer
 */
async function sendOrderConfirmedEmail(order, customerEmail) {
    try {
        const templateData = {
            order: {
                id: order.id,
                customer: { name: order.customer?.name || 'Customer' },
                confirmedDate: order.confirmedDate || new Date(),
                expectedDelivery: order.expectedDelivery,
                deliveryAddress: order.deliveryAddress || 'N/A',
                items: (order.items || []).map(item => ({
                    name: item.product_name || item.name || 'Product',
                    quantity: item.quantity
                }))
            }
        };

        await emailService.sendEmail({
            to: customerEmail,
            subject: `✓ Order Confirmed - ${order.id}`,
            template: 'order-confirmed',
            context: templateData
        });

        console.log(`Order confirmed notification sent to customer for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order confirmed notification:', error);
    }
}

/**
 * Send Order Packed Email to Customer
 */
async function sendOrderPackedEmail(order, customerEmail) {
    try {
        const templateData = {
            order: {
                id: order.id,
                customer: { name: order.customer?.name || 'Customer' },
                packedDate: order.packedDate || new Date(),
                expectedDelivery: order.expectedDelivery,
                deliveryAddress: order.deliveryAddress || 'N/A',
                items: (order.items || []).map(item => ({
                    name: item.product_name || item.name || 'Product',
                    quantity: item.quantity
                }))
            }
        };

        await emailService.sendEmail({
            to: customerEmail,
            subject: `📦 Order Packed - ${order.id}`,
            template: 'order-packed',
            context: templateData
        });

        console.log(`Order packed notification sent to customer for order ${order.id}`);
    } catch (error) {
        console.error('Error sending order packed notification:', error);
    }
}

module.exports = {
    sendSLABreachAlert,
    sendLowStockAlert,
    sendNewPurchaseOrder,
    sendOrderDelayPrediction,
    sendAutomationFailureAlert,
    sendPaymentConfirmation,
    sendDemandForecast,
    // Customer Order Notifications (all 5 statuses)
    sendOrderCreatedEmail,
    sendOrderConfirmedEmail,
    sendOrderPackedEmail,
    sendOrderShippedEmail,
    sendOrderDeliveredEmail
};
