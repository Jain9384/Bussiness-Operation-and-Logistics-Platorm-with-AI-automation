
const axios = require('axios');
const { Client } = require('pg');
require('dotenv').config({ path: '../.env' });

const API_URL = 'http://localhost:5000/api';
const DB_CONFIG = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'logistics_platform',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
};

async function runTest() {
    const client = new Client(DB_CONFIG);
    await client.connect();

    try {
        console.log('1. Setting up Test Inventory...');
        // Clean up previous test
        // Get inventory ID first to delete related orders
        const existingInv = await client.query("SELECT inventory_id FROM inventory WHERE sku = 'TEST-SKU-001'");
        if (existingInv.rows.length > 0) {
            const idToDelete = existingInv.rows[0].inventory_id;
            await client.query("DELETE FROM orders WHERE inventory_id = $1", [idToDelete]);
            await client.query("DELETE FROM stock_movements WHERE inventory_id = $1", [idToDelete]);
            await client.query("DELETE FROM alerts WHERE message LIKE '%TEST-SKU-001%'");
            await client.query("DELETE FROM inventory WHERE inventory_id = $1", [idToDelete]);
        }

        const invRes = await client.query(`
            INSERT INTO inventory (product_name, sku, location, min_stock, current_stock, status, created_at, updated_at)
            VALUES ('Test Widget', 'TEST-SKU-001', 'Warehouse A', 10, 12, 'In Stock', NOW(), NOW())
            RETURNING inventory_id, current_stock;
        `);
        const inventoryId = invRes.rows[0].inventory_id;
        const initialStock = invRes.rows[0].current_stock;
        console.log(`Inventory created. ID: ${inventoryId}, Stock: ${initialStock}`);

        // --------------------------------------------------------------------------------
        console.log('\n2. Creating Normal Order (Should Trigger Stock Movement OUT)...');
        const orderRes = await axios.post(`${API_URL}/orders`, {
            order_number: `ORD-TEST-${Date.now()}`,
            customer_name: 'Test Customer',
            pickup_address: '123 Test St',
            delivery_address: '456 Test Ave',
            priority: 'normal',
            package_type: 'Box',
            weight_kg: 5,
            inventory_id: inventoryId
        });

        if (orderRes.data.success) {
            console.log('Order created successfully:', orderRes.data.data.order_number);
        } else {
            console.error('Failed to create order:', orderRes.data);
            return;
        }

        // Check Inventory
        const invCheck1 = await client.query(`SELECT current_stock FROM inventory WHERE inventory_id = $1`, [inventoryId]);
        console.log(`Stock after order: ${invCheck1.rows[0].current_stock} (Expected: 11)`);

        // Check Stock Movement
        const moveCheck1 = await client.query(`SELECT * FROM stock_movements WHERE inventory_id = $1 AND reference_type = 'ORDER' ORDER BY movement_time DESC LIMIT 1`, [inventoryId]);
        if (moveCheck1.rows.length > 0 && moveCheck1.rows[0].movement_type === 'OUT' && moveCheck1.rows[0].quantity === 1) {
            console.log('✅ StockMovement (OUT) logged successfully.');
        } else {
            console.error('❌ StockMovement (OUT) NOT found or incorrect.');
        }

        // --------------------------------------------------------------------------------
        console.log('\n3. Creating Bulk Order (Should trigger Alert & Bulk Flag)...');
        // Initial stock 12 -> 11. Min stock 10.
        // Creating order reduces to 10. Should trigger Alert (<= min_stock).

        const bulkOrderRes = await axios.post(`${API_URL}/orders`, {
            order_number: `ORD-BULK-${Date.now()}`,
            customer_name: 'Bulk Customer',
            pickup_address: '123 Test St',
            delivery_address: '456 Test Ave',
            package_type: 'Pallet',
            weight_kg: 150, // BULK
            inventory_id: inventoryId
        });

        const bulkOrder = bulkOrderRes.data.data;
        console.log(`Bulk Order Priority: ${bulkOrder.priority} (Expected: high)`);
        console.log(`Bulk Order Notes: ${bulkOrder.notes}`);

        // Check Stock (10)
        const invCheck2 = await client.query(`SELECT current_stock FROM inventory WHERE inventory_id = $1`, [inventoryId]);
        console.log(`Stock after bulk order: ${invCheck2.rows[0].current_stock} (Expected: 10)`);

        // Check Alert
        const alertCheck = await client.query(`SELECT * FROM alerts WHERE message LIKE '%TEST-SKU-001%' ORDER BY created_at DESC LIMIT 1`);
        if (alertCheck.rows.length > 0) {
            console.log('✅ Low Stock Alert created successfully.');
        } else {
            console.error('❌ Low Stock Alert NOT created.');
        }

        // --------------------------------------------------------------------------------
        console.log('\n4. Testing Return Order (Delivered -> Returned)...');
        // Manually set status to 'delivered' to simulate logic
        await client.query(`UPDATE orders SET status = 'delivered' WHERE order_id = $1`, [bulkOrder.order_id]);

        const returnRes = await axios.post(`${API_URL}/orders/${bulkOrder.order_id}/return`, {
            reason: 'Defective Item'
        });

        if (returnRes.data.success) {
            console.log('Order returned successfully.');
        } else {
            console.error('Failed to return order:', returnRes.data);
        }

        // Check Stock (Should be back to 11)
        const invCheck3 = await client.query(`SELECT current_stock FROM inventory WHERE inventory_id = $1`, [inventoryId]);
        console.log(`Stock after return: ${invCheck3.rows[0].current_stock} (Expected: 11)`);

        // Check Stock Movement (IN - RETURN)
        const moveCheck2 = await client.query(`SELECT * FROM stock_movements WHERE inventory_id = $1 AND reference_type = 'RETURN' ORDER BY movement_time DESC LIMIT 1`, [inventoryId]);
        if (moveCheck2.rows.length > 0 && moveCheck2.rows[0].movement_type === 'IN') {
            console.log('✅ StockMovement (RETURN) logged successfully.');
        } else {
            console.error('❌ StockMovement (RETURN) NOT found.');
        }


    } catch (error) {
        console.error('Test Failed:', error.message);
        if (error.response) console.error('Response data:', error.response.data);
    } finally {
        await client.end();
    }
}

runTest();
