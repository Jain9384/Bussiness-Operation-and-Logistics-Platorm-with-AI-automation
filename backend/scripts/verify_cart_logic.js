const axios = require('axios');
const { sequelize, User, Inventory, Cart, CartProduct, Order, StockMovement } = require('../src/models');
const { getAuthToken } = require('./test_utils');

const API_URL = 'http://localhost:5000/api';

async function runTest() {
    console.log('Starting Cart Logic Verification...');

    // 1. Setup Test Data
    console.log('\n1. Setting up Test Data...');
    const t = await sequelize.transaction();
    let inventoryItem, user, token;

    try {
        // Create Test Inventory Item with limited stock
        inventoryItem = await Inventory.create({
            product_name: 'Smart Cart Test Widget',
            sku: `TEST-CART-${Date.now()}`,
            category: 'test',
            location: 'test-loc',
            min_stock: 5,
            current_stock: 10,
            unit: 'units'
        }, { transaction: t });

        // Get a user (assuming user ID 1 exists from seeding, or create one)
        user = await User.findByPk(1, { transaction: t });
        if (!user) {
            throw new Error('User ID 1 not found. Please seed users.');
        }

        await t.commit();
        console.log(`Inventory created. ID: ${inventoryItem.inventory_id}, Stock: 10`);

        // Get Auth Token (Login simulation)
        // For this script, we'll assume we can use a helper or just bypass auth middleware if testing controller directly?
        // Actually, let's use the models directly for some checks, but API for full flow is better.
        // Since I don't have a ready `getAuthToken` helper that works easily with the current setup without credentials,
        // I will simulate the specific logic calls OR I can just run this as a "Model/Controller Logic Test" rather than HTTP test.
        // Let's test the Controller logic by invoking specific functions or just using axios if I have a token.
        // I'll stick to direct Model/Controller logic testing to be faster and avoid auth complexity in script.

        // Wait, I need to test the API flow to be sure.
        // Let's try to login as 'jainjohn404@gmail.com' (from seed)
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: 'jainjohn404@gmail.com',
                uid: 'firebase-uid-placeholder' // The backend mock might expect a token. 
                // Checks verify_backend_logic.js... it uses direct model manipulation mostly.
            });
            // The backend auth middleware expects a Firebase token.
            // I'll mock the req/res objects and call controller methods directly for this script to avoid Auth Header issues.
        } catch (e) {
            // console.log('Login skipped, using direct controller testing');
        }

    } catch (error) {
        await t.rollback();
        console.error('Setup failed:', error);
        return;
    }

    const { cartController } = require('../src/controllers');

    // Mock Req/Res
    const mockRes = () => {
        const res = {};
        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (data) => { res.data = data; return res; };
        return res;
    };

    const mockReq = (body = {}, params = {}, user = { userId: 1 }) => ({
        body,
        params,
        user
    });

    try {
        // 2. Add to Cart (Normal)
        console.log('\n2. Testing Add to Cart (Normal)...');
        let req = mockReq({ inventory_id: inventoryItem.inventory_id, quantity: 2 });
        let res = mockRes();
        await cartController.addToCart(req, res);

        if (res.data.success && res.data.data.items.length === 1) {
            console.log('✅ Added 2 items successfully.');
        } else {
            console.error('❌ Failed to add items:', res.data);
        }

        // 3. Bulk Warning Check (> 50% of 10 = 5)
        console.log('\n3. Testing Bulk Warning...');
        // Current in cart: 2. Add 4 more -> Total 6 (> 5).
        req = mockReq({ inventory_id: inventoryItem.inventory_id, quantity: 4 });
        res = mockRes();
        await cartController.addToCart(req, res);

        const cartItem = res.data.data.items.find(i => i.inventory_id === inventoryItem.inventory_id);
        if (cartItem.quantity === 6 && cartItem.is_bulk_warning === true) {
            console.log('✅ Bulk warning triggered successfully (Qty: 6, Stock: 10).');
        } else {
            console.error('❌ Bulk warning failed or quantity mismatch:', cartItem);
        }

        // 4. Over Stock Check (Add 10 more -> Total 16 > 10)
        console.log('\n4. Testing Over Stock Prevention...');
        req = mockReq({ inventory_id: inventoryItem.inventory_id, quantity: 10 });
        res = mockRes();
        await cartController.addToCart(req, res);

        if (!res.data.success && res.statusCode === 400) {
            console.log('✅ Prevention successful: ' + res.data.error);
        } else {
            console.error('❌ Should have failed but succeeded:', res.data);
        }

        // 5. Checkout
        console.log('\n5. Testing Checkout...');
        req = mockReq({
            customer_name: 'Test Cart User',
            pickup_address: 'Loc A',
            delivery_address: 'Loc B'
        });
        res = mockRes();
        await cartController.checkout(req, res);

        if (res.data.success && res.data.orders.length === 1) {
            console.log(`✅ Checkout successful. Created ${res.data.orders.length} order(s).`);

            // Verify Stock Deduction (Starts 10, Bought 6, Left 4)
            const updatedItem = await Inventory.findByPk(inventoryItem.inventory_id);
            if (updatedItem.current_stock === 4) {
                console.log('✅ Stock deducted correctly (10 -> 4).');
            } else {
                console.error(`❌ Stock deduction error. Expected 4, got ${updatedItem.current_stock}`);
            }

            // Verify Cart Status
            const oldCart = await Cart.findOne({ where: { user_id: 1, status: 'ordered' }, order: [['updated_at', 'DESC']] });
            if (oldCart) {
                console.log('✅ Cart marked as ordered.');
            } else {
                console.error('❌ Cart status not updated.');
            }

        } else {
            console.error('❌ Checkout failed:', res.data);
        }

    } catch (error) {
        console.error('Test Execution Error:', error);
    } finally {
        // Cleanup
        console.log('\nCleaning up...');
        await StockMovement.destroy({ where: { inventory_id: inventoryItem.inventory_id } });
        // Delete Orders, CartProducts, Cart, Inventory... (Simplified for now)
        // await sequelize.close(); 
    }
}

runTest();
