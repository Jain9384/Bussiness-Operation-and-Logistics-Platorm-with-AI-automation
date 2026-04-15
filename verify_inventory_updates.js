const { sequelize, Inventory, Order, RiskRecord, StockMovement } = require('./backend/src/models');
const InventoryService = require('./backend/src/services/inventoryService');
const logger = require('./backend/src/utils/logger');

// Ensure sequelize is initialized
if (!sequelize || typeof sequelize.transaction !== 'function') {
    console.error('Sequelize not properly loaded from models!');
    process.exit(1);
}

sequelize.options.logging = false;

async function verifyInventoryUpdates() {
    console.log('--- STARTING INVENTORY UPDATE VERIFICATION ---');

    try {
        // 1. Pick or create a test product
        let product = await Inventory.findOne({ where: { sku: 'TEST-PROD-001' } });
        if (!product) {
            product = await Inventory.create({
                product_name: 'Test Smart Watch',
                sku: 'TEST-PROD-001',
                location: 'Warehouse A',
                min_stock: 10,
                current_stock: 12, // Close to min_stock
                unit: 'units',
                status: 'In Stock',
                price: 199.99,
                cost: 120.00
            });
            console.log('Created test product.');
        } else {
            // Reset for clean test
            product.current_stock = 12;
            product.min_stock = 10;
            await product.save();
            console.log('Reset test product stock to 12 and min_stock to 10.');
        }

        console.log(`[VERIFY] Initial Data: ${JSON.stringify(product.toJSON())}`);

        // 2. Mock an order creation that drops stock below min_stock
        const orderItems = [{
            product_id: product.inventory_id,
            product_name: product.product_name,
            quantity: 5 // Resulting stock: 7 (below min_stock of 10)
        }];

        console.log(`Placing order for 5 units...`);
        const transaction = await sequelize.transaction();

        try {
            // Simulate the logic in createOrder
            const order = await Order.create({
                order_number: 'ORD-TEST-' + Date.now(),
                customer_name: 'Test Customer',
                status: 'created',
                items: orderItems,
                total_amount: 199.99 * 5
            }, { transaction });

            await InventoryService.deductInventoryForOrder(
                order.order_id,
                orderItems,
                null,
                transaction
            );

            await transaction.commit();
            console.log('Order placed and inventory deducted successfully.');
        } catch (err) {
            await transaction.rollback();
            console.error('Transaction failed:', err.message);
            return;
        }

        // 3. Verify Product Status and Stock
        await product.reload();
        console.log(`[DIAGNOSTIC] Inventory ID: ${product.inventory_id}`);
        console.log(`[DIAGNOSTIC] Current Stock: ${product.current_stock}`);
        console.log(`[DIAGNOSTIC] Min Stock: ${product.min_stock}`);
        console.log(`[DIAGNOSTIC] Status: "${product.status}"`);

        if (product.current_stock === 7 && product.status === 'Low Stock') {
            console.log('✅ PASS: Stock and status updated correctly.');
        } else {
            console.log(`❌ FAIL: Stock or status mismatch. Expected Stock: 7, Got: ${product.current_stock}. Expected Status: "Low Stock", Got: "${product.status}"`);
        }

        // 4. Verify StockMovement
        const movement = await StockMovement.findOne({
            where: { reference_id: (await Order.findOne({ order: [['created_at', 'DESC']] })).order_id },
            order: [['created_at', 'DESC']]
        });
        if (movement && movement.movement_type === 'OUT' && movement.quantity === 5) {
            console.log('✅ PASS: StockMovement record created correctly.');
        } else {
            console.log('❌ FAIL: StockMovement record missing or incorrect.');
        }

        // 5. Verify RiskRecord
        const risk = await RiskRecord.findOne({
            where: {
                risk_type: 'inventory_shortage',
                reference_id: product.inventory_id,
                status: 'active'
            },
            order: [['detected_at', 'DESC']]
        });
        if (risk) {
            console.log(`✅ PASS: Low stock risk detected automatically (Score: ${risk.normalized_score}, Severity: ${risk.severity}).`);
        } else {
            console.log('❌ FAIL: Low stock risk NOT detected.');
        }

        console.log('--- VERIFICATION COMPLETE ---');

    } catch (error) {
        console.error('Verification failed with error:', error);
    } finally {
        // Clean up: delete test product if desired, or leave it
        // await sequelize.close();
    }
}

verifyInventoryUpdates();
