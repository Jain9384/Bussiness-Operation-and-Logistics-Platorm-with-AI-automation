const Order = require('../models/Order');
const OrderStatusHistory = require('../models/OrderStatusHistory');
const InventoryService = require('../services/inventoryService');
const notificationService = require('../services/notificationTriggerService'); // ADD EMAIL SERVICE
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Enhanced Order Lifecycle Controller
 * 
 * Complete order lifecycle management with inventory integration
 * Supports: Created → Confirmed → Packed → Shipped → Delivered workflow
 */

class OrderLifecycleController {
    /**
     * Create new order
     * POST /api/orders/lifecycle
     */
    static async createOrder(req, res) {
        const transaction = await sequelize.transaction();

        try {
            const {
                customer_name,
                items, // [{product_id, product_name, quantity, unit_price}]
                shipping_cost = 0,
                tax = 0,
            } = req.body;

            let customer_email = req.body.customer_email;
            if (customer_email && typeof customer_email === 'string') {
                customer_email = customer_email.trim();
                if (customer_email === '') customer_email = null;
            } else {
                customer_email = null;
            }

            let customer_phone = req.body.customer_phone;
            if (customer_phone && typeof customer_phone === 'string') {
                customer_phone = customer_phone.trim();
                if (customer_phone === '') customer_phone = null;
            } else {
                customer_phone = null;
            }

            let customer_address = req.body.customer_address;
            if (customer_address && typeof customer_address === 'string') {
                customer_address = customer_address.trim();
                if (customer_address === '') customer_address = null;
            } else {
                customer_address = null;
            }

            let notes = req.body.notes;
            if (notes && typeof notes === 'string') {
                notes = notes.trim();
                if (notes === '') notes = null;
            } else {
                notes = null;
            }

            // Validate required fields
            if (!customer_name || !items || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Customer name and items are required',
                });
            }

            // Validate stock availability
            const stockValidation = await InventoryService.validateOrderStock(items);
            if (!stockValidation.valid) {
                const firstError = stockValidation.outOfStock[0];
                const errorMessage = firstError 
                    ? `Insufficient stock. Available: ${firstError.available}, Required: ${firstError.requested}`
                    : 'Insufficient stock';

                return res.status(400).json({
                    success: false,
                    message: errorMessage,
                    outOfStock: stockValidation.outOfStock,
                    lowStock: stockValidation.lowStock,
                });
            }

            // Detect bulk order
            const bulkDetection = await InventoryService.detectBulkOrder(items);

            // Calculate pricing
            const subtotal = items.reduce((sum, item) => {
                const qty = InventoryService.parseQuantity(item.quantity);
                item.total_price = qty * item.unit_price;
                return sum + item.total_price;
            }, 0);

            const total_amount = subtotal + parseFloat(tax) + parseFloat(shipping_cost);

            // Generate order number
            const order_number = await Order.generateOrderNumber();

            // Calculate risk score
            const risk_score = OrderLifecycleController.calculateRiskScore({
                is_bulk_order: bulkDetection.isBulk,
                total_amount,
                items,
            });

            // Create order
            const order = await Order.create({
                order_number,
                customer_name,
                customer_email,
                customer_phone,
                customer_address,
                items,
                subtotal,
                tax,
                shipping_cost,
                total_amount,
                status: 'created',
                is_bulk_order: bulkDetection.isBulk,
                bulk_order_threshold: bulkDetection.maxThreshold,
                risk_score,
                risk_factors: {
                    bulk_order: bulkDetection.isBulk,
                    bulk_items: bulkDetection.items,
                    low_stock_warnings: stockValidation.lowStock,
                },
                notes,
                created_by: req.user?.user_id,
            }, { transaction });

            // Deduct inventory immediately (reserve stock)
            await InventoryService.deductInventoryForOrder(
                order.order_id,
                items,
                req.user?.user_id,
                transaction
            );

            await transaction.commit();

            // 📧 SEND ORDER CREATED EMAIL TO CUSTOMER (AFTER COMMIT)
            if (customer_email) {
                try {
                    await notificationService.sendOrderCreatedEmail({
                        id: order.order_number || order.order_id,
                        customer: { name: customer_name },
                        createdAt: order.created_at,
                        expectedDelivery: order.estimated_delivery,
                        deliveryAddress: customer_address,
                        totalAmount: total_amount,
                        items: items
                    }, customer_email);
                    console.log(`✅ Order created email sent to ${customer_email}`);
                } catch (emailError) {
                    console.error('Error sending order created email:', emailError);
                    // Don't fail the order creation if email fails
                }
            }

            // Trigger risk scan in background if risk score exists
            if (risk_score >= 1.0) {
                console.log(`[DEBUG] Triggering risk scan for order ${order.order_number} with score ${risk_score}`);
                const riskDetection = require('../services/riskDetection');
                const alertGeneration = require('../services/alertGeneration');

                // Run in background to not block response
                (async () => {
                    try {
                        console.log(`[DEBUG] Starting background detectHighRiskOrders for ${order.order_number}`);
                        await riskDetection.detectHighRiskOrders('order-creation', req.user?.user_id);
                        await alertGeneration.generateAlertsForActiveRisks();
                        console.log(`[DEBUG] Background risk scan complete for ${order.order_number}`);
                    } catch (err) {
                        console.error('Background risk scan failed:', err);
                    }
                })();
            }

            res.status(201).json({
                success: true,
                message: 'Order created successfully',
                data: order,
                warnings: {
                    bulk_order: bulkDetection.isBulk ? bulkDetection : null,
                    low_stock: stockValidation.lowStock.length > 0 ? stockValidation.lowStock : null,
                },
            });
        } catch (error) {
            if (transaction) await transaction.rollback();
            console.error('Create order error:', error);

            // Debug logging
            try {
                const fs = require('fs');
                fs.writeFileSync('error_log.txt', `${new Date().toISOString()} - ${error.message}\n${error.stack}\n`);
            } catch (err) {
                console.error('Failed to write error log', err);
            }

            res.status(500).json({
                success: false,
                message: 'Error creating order',
                error: error.message,
            });
        }
    }

    /**
     * Confirm order (deduct inventory)
     * POST /api/orders/lifecycle/:id/confirm
     */
    static async confirmOrder(req, res) {
        const transaction = await sequelize.transaction();

        try {
            const { id } = req.params;
            const order = await Order.findByPk(id, { transaction });

            if (!order) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Order not found',
                });
            }

            // Validate status transition
            if (!order.canTransitionTo('confirmed')) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Cannot confirm order with status: ${order.status}`,
                });
            }


            // NOTE: Stock was already deducted when the order was created (deductInventoryForOrder).
            // Re-validating here would always fail for items that depleted the stock.
            // Confirmation only finalises the order, no additional stock deduction needed.


            // Inventory already deducted at creation phase
            // order.confirmed_at will track when the payment/order was finalized

            // Update order status
            const previousStatus = order.status;
            order.status = 'confirmed';
            order.confirmed_at = new Date();
            order.updated_by = req.user?.user_id;
            await order.save({ transaction });

            // Create status history
            await OrderStatusHistory.create({
                order_id: order.order_id,
                from_status: previousStatus,
                to_status: 'confirmed',
                changed_by: req.user?.user_id,
                notes: 'Order confirmed, inventory deducted',
                automated: false,
            }, { transaction });

            await transaction.commit();

            // 📧 SEND ORDER CONFIRMED EMAIL TO CUSTOMER
            if (order.customer_email) {
                try {
                    await notificationService.sendOrderConfirmedEmail({
                        id: order.order_number || order.order_id,
                        customer: { name: order.customer_name },
                        confirmedDate: new Date(),
                        expectedDelivery: order.estimated_delivery,
                        deliveryAddress: order.customer_address,
                        items: order.items || []
                    }, order.customer_email);
                    console.log(`✅ Order confirmed email sent to ${order.customer_email}`);
                } catch (emailError) {
                    console.error('Error sending confirmed email:', emailError);
                }
            }

            res.json({
                success: true,
                message: 'Order confirmed successfully',
                data: order,
            });
        } catch (error) {
            await transaction.rollback();
            console.error('Confirm order error:', error);
            res.status(500).json({
                success: false,
                message: 'Error confirming order',
                error: error.message,
            });
        }
    }

    /**
     * Update order status
     * POST /api/orders/lifecycle/:id/status
     */
    static async updateOrderStatus(req, res) {
        const transaction = await sequelize.transaction();

        try {
            const { id } = req.params;
            const { status: newStatus, tracking_number, carrier, notes } = req.body;

            const order = await Order.findByPk(id, { transaction });

            if (!order) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Order not found',
                });
            }

            // Validate status transition
            if (!order.canTransitionTo(newStatus)) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Cannot transition from ${order.status} to ${newStatus}`,
                    allowedTransitions: OrderLifecycleController.getAllowedTransitions(order.status),
                });
            }

            const previousStatus = order.status;
            order.status = newStatus;
            order.updated_by = req.user?.user_id;

            // Update timestamps based on status
            const now = new Date();
            if (newStatus === 'packed') order.packed_at = now;
            if (newStatus === 'shipped') {
                order.shipped_at = now;
                if (tracking_number) order.tracking_number = tracking_number;
                if (carrier) order.carrier = carrier;
            }
            if (newStatus === 'delivered') order.delivered_at = now;
            if (newStatus === 'cancelled') order.cancelled_at = now;

            await order.save({ transaction });

            // Create status history
            await OrderStatusHistory.create({
                order_id: order.order_id,
                from_status: previousStatus,
                to_status: newStatus,
                changed_by: req.user?.user_id,
                notes: notes || `Status updated to ${newStatus}`,
                automated: false,
            }, { transaction });

            await transaction.commit();

            // 📧 SEND EMAIL NOTIFICATIONS BASED ON STATUS CHANGE
            if (order.customer_email) {
                try {
                    const orderItems = order.items || [];

                    if (newStatus === 'packed') {
                        await notificationService.sendOrderPackedEmail({
                            id: order.order_number || order.order_id,
                            customer: { name: order.customer_name },
                            packedDate: new Date(),
                            expectedDelivery: order.estimated_delivery,
                            deliveryAddress: order.customer_address,
                            items: orderItems
                        }, order.customer_email);
                        console.log(`✅ Order packed email sent to ${order.customer_email}`);
                    }
                    else if (newStatus === 'shipped') {
                        await notificationService.sendOrderShippedEmail({
                            id: order.order_number || order.order_id,
                            customer: { name: order.customer_name },
                            trackingNumber: order.tracking_number,
                            carrier: order.carrier,
                            shippedDate: new Date(),
                            expectedDelivery: order.estimated_delivery,
                            trackingUrl: order.tracking_url,
                            deliveryAddress: order.customer_address,
                            items: orderItems
                        }, order.customer_email);
                        console.log(`✅ Order shipped email sent to ${order.customer_email}`);
                    }
                    else if (newStatus === 'delivered') {
                        await notificationService.sendOrderDeliveredEmail({
                            id: order.order_number || order.order_id,
                            customer: { name: order.customer_name },
                            deliveredDate: order.delivered_at || new Date(),
                            deliveredTo: order.customer_name,
                            totalAmount: order.total_amount || 0,
                            items: orderItems
                        }, order.customer_email);
                        console.log(`✅ Order delivered email sent to ${order.customer_email}`);
                    }
                } catch (emailError) {
                    console.error(`Error sending ${newStatus} email:`, emailError);
                }
            }

            res.json({
                success: true,
                message: `Order status updated to ${newStatus}`,
                data: order,
            });
        } catch (error) {
            await transaction.rollback();
            console.error('Update status error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating order status',
                error: error.message,
            });
        }
    }

    /**
     * Cancel order (restore inventory if confirmed)
     * POST /api/orders/lifecycle/:id/cancel
     */
    static async cancelOrder(req, res) {
        const transaction = await sequelize.transaction();

        try {
            const { id } = req.params;
            const { reason } = req.body;

            const order = await Order.findByPk(id, { transaction });

            if (!order) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Order not found',
                });
            }

            // Cannot cancel delivered orders
            if (order.status === 'delivered') {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Cannot cancel delivered orders',
                });
            }

            // Cannot cancel already cancelled orders
            if (order.status === 'cancelled') {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Order is already cancelled',
                });
            }

            // Restore inventory if order was confirmed
            if (order.requiresInventoryRestoration()) {
                await InventoryService.restoreInventoryForOrder(
                    order.order_id,
                    order.items,
                    req.user?.user_id
                );
            }

            const previousStatus = order.status;
            order.status = 'cancelled';
            order.cancelled_at = new Date();
            order.updated_by = req.user?.user_id;
            await order.save({ transaction });

            // Create status history
            await OrderStatusHistory.create({
                order_id: order.order_id,
                from_status: previousStatus,
                to_status: 'cancelled',
                changed_by: req.user?.user_id,
                notes: reason || 'Order cancelled',
                automated: false,
            }, { transaction });

            await transaction.commit();

            res.json({
                success: true,
                message: 'Order cancelled successfully',
                data: order,
                inventory_restored: order.confirmed_at !== null,
            });
        } catch (error) {
            await transaction.rollback();
            console.error('Cancel order error:', error);
            res.status(500).json({
                success: false,
                message: 'Error cancelling order',
                error: error.message,
            });
        }
    }

    /**
     * Get all orders with filters
     * GET /api/orders/lifecycle
     */
    static async getAllOrders(req, res) {
        try {
            const {
                status,
                customer_email,
                is_bulk_order,
                from_date,
                to_date,
                page = 1,
                limit = 20,
            } = req.query;

            const where = {};

            if (status && status !== 'null' && status !== 'undefined') where.status = status;
            if (customer_email && customer_email !== 'null' && customer_email !== 'undefined') {
                where.customer_email = { [Op.iLike]: `%${customer_email}%` };
            }
            if (is_bulk_order !== undefined) where.is_bulk_order = is_bulk_order === 'true';
            if (from_date) where.created_at = { [Op.gte]: new Date(from_date) };
            if (to_date) {
                where.created_at = {
                    ...where.created_at,
                    [Op.lte]: new Date(to_date),
                };
            }

            const offset = (page - 1) * limit;

            const { count, rows } = await Order.findAndCountAll({
                where,
                limit: parseInt(limit),
                offset,
                order: [['created_at', 'DESC']],
            });

            res.json({
                success: true,
                data: rows,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit),
                },
            });
        } catch (error) {
            console.error('Get orders error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching orders',
                error: error.message,
            });
        }
    }

    /**
     * Get order by ID
     * GET /api/orders/lifecycle/:id
     */
    static async getOrderById(req, res) {
        try {
            const { id } = req.params;
            const order = await Order.findByPk(id);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: 'Order not found',
                });
            }

            res.json({
                success: true,
                data: order,
            });
        } catch (error) {
            console.error('Get order error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching order',
                error: error.message,
            });
        }
    }

    /**
     * Get order status history
     * GET /api/orders/lifecycle/:id/history
     */
    static async getOrderHistory(req, res) {
        try {
            const { id } = req.params;

            const history = await OrderStatusHistory.findAll({
                where: { order_id: id },
                order: [['changed_at', 'ASC']],
            });

            res.json({
                success: true,
                data: history,
            });
        } catch (error) {
            console.error('Get order history error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching order history',
                error: error.message,
            });
        }
    }

    /**
     * Get order statistics
     * GET /api/orders/lifecycle/stats
     */
    static async getOrderStats(req, res) {
        try {
            const stats = await Order.findAll({
                attributes: [
                    'status',
                    [sequelize.fn('COUNT', sequelize.col('order_id')), 'count'],
                    [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_revenue'],
                ],
                group: ['status'],
            });

            const bulkOrders = await Order.count({
                where: { is_bulk_order: true },
            });

            const totalOrders = await Order.count();

            res.json({
                success: true,
                data: {
                    by_status: stats,
                    total_orders: totalOrders,
                    bulk_orders: bulkOrders,
                },
            });
        } catch (error) {
            console.error('Get order stats error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching order statistics',
                error: error.message,
            });
        }
    }

    // Helper Methods

    static calculateRiskScore({ is_bulk_order, total_amount, items }) {
        let score = 0;

        // Bulk order adds 3 points
        if (is_bulk_order) score += 3;

        // High value order (>$10,000) adds 2 points
        if (total_amount > 10000) score += 2;

        // Large number of items adds 1 point
        if (items.length > 10) score += 1;

        return Math.min(score, 10); // Cap at 10
    }

    static getAllowedTransitions(currentStatus) {
        const transitions = {
            'created': ['confirmed', 'cancelled'],
            'confirmed': ['packed', 'cancelled'],
            'packed': ['shipped', 'cancelled'],
            'shipped': ['delivered', 'delayed'],
            'delayed': ['delivered', 'cancelled'],
            'delivered': [],
            'cancelled': [],
        };

        return transitions[currentStatus] || [];
    }
}

module.exports = OrderLifecycleController;
