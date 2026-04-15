const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { Order, OrderItem, Customer, InventoryAsset } = models;
const { authenticate } = require('../middleware/auth');

/**
 * AI Order Handler — Simplified order creation for AI Assistant
 *
 * Unlike the standard order flow (which requires email verification),
 * this handler accepts a pre-validated AI payload and creates the order
 * directly. It emits WebSocket events so the Orders module updates
 * in real-time.
 *
 * POST /api/ai/create-order
 * Body: {
 *   customer_name: string,
 *   delivery_location: string,
 *   items: [{ inventory_item_id, product_name, quantity, unit_price }],
 *   created_by: 'AI_ASSISTANT'
 * }
 */
const aiOrderHandler = {

    async createOrder(req, res) {
        const transaction = await sequelize.transaction();
        try {
            const { customer_name, customer_email, customer_phone, delivery_location, items, created_by = 'AI_ASSISTANT' } = req.body;

            // ── Validation ────────────────────────────────────────────────────────────
            if (!items || !Array.isArray(items) || items.length === 0) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: 'No items provided' });
            }
            if (!delivery_location || delivery_location.trim().length < 2) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: 'Delivery location is required' });
            }

            // ── Stock Validation ──────────────────────────────────────────────────────
            const InventoryService = require('../services/inventoryService');
            const stockCheck = await InventoryService.validateOrderStock(items);
            if (!stockCheck.valid) {
                await transaction.rollback();
                const first = stockCheck.outOfStock[0];
                return res.status(400).json({
                    success: false,
                    message: first
                        ? `Insufficient stock for "${first.name || first.asset_name || 'item'}". Available: ${first.available}, Requested: ${first.requested}`
                        : 'Insufficient stock',
                    outOfStock: stockCheck.outOfStock
                });
            }

            // ── Find or Create Anonymous Customer ─────────────────────────────────────
            const aiEmail = customer_email || `ai-assistant@thangam.internal`;
            const phoneStr = customer_phone || '0000000000';
            const [customerRecord] = await Customer.findOrCreate({
                where: { email: aiEmail },
                defaults: {
                    customer_code: `CUS-AI-${Date.now().toString().slice(-6)}`,
                    first_name: customer_name ? customer_name.split(' ')[0] : 'AI',
                    last_name: customer_name ? customer_name.split(' ').slice(1).join(' ') : 'Order',
                    phone: phoneStr,
                    status: 'Active',
                    billing_address: { city: delivery_location }
                },
                transaction
            });

            // Always update the name and phone to match the current order's customer
            if (customer_name || customer_phone) {
                await customerRecord.update({
                    first_name: customer_name ? customer_name.split(' ')[0] : customerRecord.first_name,
                    last_name: customer_name ? customer_name.split(' ').slice(1).join(' ') : customerRecord.last_name,
                    phone: customer_phone || customerRecord.phone
                }, { transaction });
            }

            // ── Calculate Totals ──────────────────────────────────────────────────────
            const subtotal = items.reduce((sum, item) => {
                return sum + (parseFloat(item.unit_price || 0) * parseInt(item.quantity || 1));
            }, 0);
            const tax_amount = subtotal * 0.18;
            const total_amount = subtotal + tax_amount;
            const order_number = `ORD-AI-${Date.now().toString().slice(-6)}`;

            // ── Create Order ──────────────────────────────────────────────────────────
            const order = await Order.create({
                order_number,
                customer_id: customerRecord.customer_id,
                customer_name: customer_name || 'AI Assistant Order',
                customer_email: aiEmail,
                subtotal,
                tax_amount,
                total_amount,
                status: 'confirmed',
                priority: 'normal',
                shipping_address: {
                    street: delivery_location,
                    city: delivery_location,
                    country: 'India'
                },
                notes: `Created via AI Assistant. Source: ${created_by}.`,
                created_at: new Date()
            }, { transaction });

            // ── Create Order Items ────────────────────────────────────────────────────
            await Promise.all(items.map(item =>
                OrderItem.create({
                    order_id: order.id,
                    inventory_item_id: item.inventory_item_id || item.asset_id,
                    quantity: parseInt(item.quantity),
                    unit_price: parseFloat(item.unit_price || 0),
                    sku: item.sku || 'AI-SKU',
                    product_name: item.product_name || item.name || 'Product',
                    total_price: parseFloat(item.unit_price || 0) * parseInt(item.quantity)
                }, { transaction })
            ));

            // ── Deduct Inventory Stock ────────────────────────────────────────────────
            await InventoryService.reserveInventoryForOrder(
                order.id,
                items,
                req.user?.id || req.user?.uid,
                transaction
            );

            await transaction.commit();

            // ── Audit Log ─────────────────────────────────────────────────────────────
            try {
                const { sequelize: db } = require('../config/database');
                await db.query(
                    `INSERT INTO audit_logs (domain, operation, principal_agent, payload, timestamp)
                     VALUES ('ORDERS', 'CREATE', 'AI_ASSISTANT', :payload::jsonb, NOW())`,
                    {
                        replacements: {
                            payload: JSON.stringify({
                                order_number,
                                order_id: order.id,
                                customer_name,
                                delivery_location,
                                items: items.map(i => ({ name: i.product_name, qty: i.quantity })),
                                source: 'AI_ASSISTANT'
                            })
                        }
                    }
                );
            } catch (auditErr) {
                logger.warn('[AI Order] Audit log failed (non-critical):', auditErr.message);
            }

            // ── Real-Time WebSocket Emission ──────────────────────────────────────────
            try {
                const { getIO, emitAnalyticsUpdate } = require('../websocket');
                const io = getIO();
                const wsPayload = {
                    id: order.id,
                    order_number: order.order_number,
                    status: order.status,
                    total_amount: order.total_amount,
                    customer_name: order.customer_name,
                    customer_email: order.customer_email,
                    priority: order.priority,
                    created_at: order.created_at,
                    source: 'AI_ASSISTANT'
                };
                if (io) {
                    io.emit('order_created', wsPayload);
                    io.emit('ai_order_created', wsPayload); // Extra event for AI tracking
                    io.emit('analytics_order_update', wsPayload);
                    logger.info(`[AI Order] Emitted order_created for ${order_number}`);
                }
                emitAnalyticsUpdate('NEW_ORDER');

                // Trigger AGI risk assessment
                const agiOrderService = require('../services/agiOrderService');
                setImmediate(() => agiOrderService.assessOrderRisk(order, items).catch(() => {}));

            } catch (wsErr) {
                logger.warn('[AI Order] WebSocket emission failed (non-critical):', wsErr.message);
            }

            logger.info(`[AI Order] Successfully created ${order_number} via AI Assistant`);

            return res.status(201).json({
                success: true,
                message: 'Order created successfully',
                data: {
                    id: order.id,
                    order_number: order.order_number,
                    customer_name: order.customer_name,
                    delivery_location,
                    total_amount: order.total_amount,
                    status: order.status,
                    items_count: items.length,
                    created_at: order.created_at
                }
            });

        } catch (error) {
            try {
                if (transaction && !transaction.finished) await transaction.rollback();
            } catch (rbErr) {}
            logger.error('[AI Order] Creation failed:', error.message);
            return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
        }
    },

    /**
     * GET /api/ai/inventory-products
     * Returns available inventory products for AI product selection UI
     */
    async getInventoryProducts(req, res) {
        try {
            const { sequelize: db } = require('../config/database');
            const [products] = await db.query(`
                SELECT 
                    id AS inventory_id,
                    asset_name AS product_name,
                    sku,
                    current_stock AS available_quantity,
                    unit,
                    unit_price,
                    category,
                    status AS stock_status,
                    critical_threshold
                FROM inventory_assets
                WHERE current_stock > 0
                ORDER BY asset_name ASC
                LIMIT 100
            `);
            return res.json({ success: true, data: products });
        } catch (error) {
            logger.error('[AI Order] Failed to fetch inventory products:', error.message);
            return res.status(500).json({ success: false, data: [] });
        }
    }
};

module.exports = aiOrderHandler;
