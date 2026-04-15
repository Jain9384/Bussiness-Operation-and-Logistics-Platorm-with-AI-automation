const Cart = require('../models/Cart');
const CartProduct = require('../models/CartProduct');
const Inventory = require('../models/Inventory');
const Order = require('../models/Order');
const StockMovement = require('../models/StockMovement');
const RiskRecord = require('../models/RiskRecord');
const InventoryService = require('../services/inventoryService');
const { sequelize } = require('../config/database');
const riskDetectionService = require('../services/riskDetection');
const auditLogger = require('../services/auditLogger');

module.exports = {
    // Get current active cart
    async getCart(req, res) {
        try {
            console.log('GET /cart - User ID:', req.user?.user_id);
            // Find or create active cart for user
            const [cart] = await Cart.findOrCreate({
                where: {
                    user_id: req.user.user_id,
                    status: 'active'
                },
                include: [{
                    model: CartProduct,
                    as: 'items',
                    include: [{ model: Inventory, as: 'inventory_item' }]
                }]
            });

            return res.json({ success: true, data: cart });
        } catch (error) {
            console.error('Error fetching cart:', error);
            return res.status(500).json({ success: false, error: 'Failed to fetch cart', details: error.message });
        }
    },

    // Add item to cart
    async addToCart(req, res) {
        const t = await sequelize.transaction();
        try {
            const { inventory_id, quantity } = req.body;
            const userId = req.user.user_id;

            // 1. Get Inventory & Validate Stock
            const product = await Inventory.findByPk(inventory_id, { transaction: t });
            if (!product) {
                await t.rollback();
                return res.status(404).json({ success: false, error: 'Product not found' });
            }

            const available = InventoryService.parseQuantity(product.quantity);
            const required = InventoryService.parseQuantity(quantity);
            
            console.log({
                product_id: inventory_id,
                raw_required: quantity,
                parsed_required: required,
                available
            });

            if (isNaN(available) || isNaN(required)) {
                await t.rollback();
                return res.status(400).json({ success: false, error: "Invalid stock values" });
            }

            if (available < required) {
                await t.rollback();
                return res.status(400).json({ 
                    success: false, 
                    error: `Insufficient stock. Available: ${available}, Required: ${required}` 
                });
            }

            // 2. Get Cart
            const [cart] = await Cart.findOrCreate({
                where: { user_id: userId, status: 'active' },
                transaction: t
            });

            // 3. Check if item already in cart
            let cartProduct = await CartProduct.findOne({
                where: { cart_id: cart.cart_id, inventory_id },
                transaction: t
            });

            if (cartProduct) {
                // Update existing
                const newQuantity = Number(cartProduct.quantity) + Number(quantity);
                if (newQuantity > Number(product.quantity)) {
                    await t.rollback();
                    return res.status(400).json({ 
                        success: false, 
                        error: `Cannot add. Total quantity exceeds stock (${product.quantity}).` 
                    });
                }
                cartProduct.quantity = newQuantity;
                cartProduct.is_bulk_warning = newQuantity > (item.current_stock * 0.5);
                await cartProduct.save({ transaction: t });
            } else {
                // Create new
                await CartProduct.create({
                    cart_id: cart.cart_id,
                    inventory_id,
                    quantity,
                    unit_price: item.price || 0,
                    is_bulk_warning: quantity > (item.current_stock * 0.5)
                }, { transaction: t });
            }

            await t.commit();

            // Return updated cart
            const updatedCart = await Cart.findByPk(cart.cart_id, {
                include: [{
                    model: CartProduct,
                    as: 'items',
                    include: [{ model: Inventory, as: 'inventory_item' }]
                }]
            });

            return res.json({ success: true, data: updatedCart });

            // Audit log (already returned, fire-and-forget)
            auditLogger.logCartAction('create', cart.cart_id, userId, {
                inventory_id, quantity, ip_address: req.ip
            });

        } catch (error) {
            await t.rollback();
            console.error('Error adding to cart:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    },

    // Update item quantity
    async updateCartItem(req, res) {
        const t = await sequelize.transaction();
        try {
            const { id } = req.params; // cart_product_id
            const { quantity } = req.body;

            if (quantity < 1) {
                await t.rollback();
                return res.status(400).json({ success: false, error: 'Quantity must be at least 1' });
            }

            const cartProduct = await CartProduct.findByPk(id, {
                include: [{ model: Inventory, as: 'inventory_item' }],
                transaction: t
            });

            if (!cartProduct) {
                await t.rollback();
                return res.status(404).json({ success: false, error: 'Cart item not found' });
            }

            const available = InventoryService.parseQuantity(cartProduct.inventory_item.quantity);
            const required = InventoryService.parseQuantity(quantity);
            
            console.log({
                product_id: cartProduct.inventory_id,
                raw_required: quantity,
                parsed_required: required,
                available
            });

            if (isNaN(available) || isNaN(required)) {
                await t.rollback();
                return res.status(400).json({ success: false, error: "Invalid stock values" });
            }

            if (available < required) {
                await t.rollback();
                return res.status(400).json({ 
                    success: false, 
                    error: `Insufficient stock. Available: ${available}, Required: ${required}` 
                });
            }

            cartProduct.quantity = quantity;
            cartProduct.is_bulk_warning = quantity > (cartProduct.inventory_item.current_stock * 0.5);
            await cartProduct.save({ transaction: t });

            await t.commit();
            auditLogger.logCartAction('update', cartProduct.cart_id, req.user?.user_id, {
                cart_product_id: id, new_quantity: quantity, ip_address: req.ip
            });
            return res.json({ success: true, message: 'Cart updated' });

        } catch (error) {
            await t.rollback();
            console.error('Error updating cart:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    },

    // Remove item
    async removeFromCart(req, res) {
        try {
            const { id } = req.params; // cart_product_id
            await CartProduct.destroy({ where: { cart_product_id: id } });
            auditLogger.logCartAction('delete', id, req.user?.user_id, { ip_address: req.ip });
            return res.json({ success: true, message: 'Item removed' });
        } catch (error) {
            console.error('Error removing item:', error);
            return res.status(500).json({ success: false, error: 'Failed to remove item' });
        }
    },

    // Checkout
    async checkout(req, res) {
        const t = await sequelize.transaction();
        try {
            const userId = req.user.user_id;
            const cart = await Cart.findOne({
                where: { user_id: userId, status: 'active' },
                include: [{ model: CartProduct, as: 'items' }],
                transaction: t
            });

            if (!cart || cart.items.length === 0) {
                await t.rollback();
                return res.status(400).json({ success: false, error: 'Cart is empty' });
            }

            const createdOrders = [];

            // 0. Assess Risk
            const riskAssessment = await riskDetectionService.assessTransactionRisk(cart, userId);

            if (riskAssessment.is_blocked) {
                await t.rollback();
                return res.status(403).json({
                    success: false,
                    error: `Checkout Blocked: High Risk Detected. ${riskAssessment.factors.join(', ')}`
                });
            }

            // Process each item as a separate Order (1-Order-1-Item Schema)
            for (const item of cart.items) {
                // Re-verify stock lock
                const inventoryItem = await Inventory.findByPk(item.inventory_id, { transaction: t, lock: true });

                const available = InventoryService.parseQuantity(inventoryItem.quantity);
                const required = InventoryService.parseQuantity(item.quantity);
                
                console.log({
                    product_id: item.inventory_id,
                    raw_required: item.quantity,
                    parsed_required: required,
                    available
                });

                if (available < required) {
                    await t.rollback();
                    return res.status(400).json({ 
                        success: false, 
                        error: `Stock changed for item ${item.inventory_id}. Insufficient stock. Available: ${available}, Required: ${required}` 
                    });
                }

                // Deduct Stock safely
                inventoryItem.quantity = available - required;
                await inventoryItem.save({ transaction: t });

                // Calculate Price
                const unitPrice = parseFloat(item.unit_price || inventoryItem.price || 0);
                const totalAmount = unitPrice * item.quantity;

                // Create Order
                const newOrder = await Order.create({
                    order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    customer_name: req.body.customer_name || 'Checkout User',
                    pickup_address: req.body.pickup_address || 'Warehouse',
                    delivery_address: req.body.delivery_address || 'Customer Address',
                    priority: (item.is_bulk_warning || riskAssessment.severity === 'high') ? 'high' : 'normal',
                    package_type: 'Box',
                    weight_kg: item.quantity * 1, // Assume 1kg per unit for now
                    inventory_id: item.inventory_id,
                    status: 'pending',
                    // Save calculated financials
                    revenue_amount: totalAmount,
                    notes: `Checkout from Cart #${cart.cart_id}. Risk Score: ${riskAssessment.score}.`
                }, { transaction: t });

                // Log Movement
                await StockMovement.create({
                    inventory_id: item.inventory_id,
                    movement_type: 'OUT',
                    quantity: item.quantity,
                    reference_type: 'ORDER',
                    reference_id: newOrder.order_id,
                    movement_time: new Date()
                }, { transaction: t });

                // If Risk was high, log a Risk Record linked to this order
                if (riskAssessment.score > 20) {
                    await RiskRecord.create({
                        risk_type: 'unusual_orders', // broad category
                        severity: riskAssessment.severity,
                        raw_score: riskAssessment.score,
                        normalized_score: riskAssessment.score,
                        reference_id: newOrder.order_id,
                        reference_type: 'order',
                        risk_factors: {
                            cart_factors: riskAssessment.factors,
                            checkout_total: totalAmount
                        },
                        status: 'active',
                        is_advisory: true
                    }, { transaction: t });
                }

                createdOrders.push(newOrder);
            }

            // Mark cart as ordered
            cart.status = 'ordered';
            await cart.save({ transaction: t });

            await t.commit();
            auditLogger.logCartAction('checkout', cart.cart_id, userId, {
                order_ids: createdOrders.map(o => o.order_id),
                order_count: createdOrders.length,
                risk_score: riskAssessment.score,
                ip_address: req.ip
            });
            return res.json({
                success: true,
                message: 'Checkout successful',
                orders: createdOrders,
                risk_assessment: riskAssessment
            });

        } catch (error) {
            await t.rollback();
            console.error('Checkout error:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }
};
