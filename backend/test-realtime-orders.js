/**
 * Real-time Order Visibility Verification Script
 * 
 * Objective: 
 * 1. Connect to Socket.IO server on port 5002.
 * 2. Listen for 'order_created' and 'analytics_order_update' events.
 * 3. Create a test order via the REST API.
 * 4. Verify that the received socket payloads contain the standardized 'id' and 'order_number'.
 */

const io = require('socket.io-client');
const axios = require('axios');

const SOCKET_URL = 'http://localhost:5002';
const API_URL = 'http://localhost:5002/api';

async function runTest() {
    console.log('--- STARTING REAL-TIME VERIFICATION ---');

    let orderCreatedReceived = false;
    let analyticsUpdateReceived = false;
    let testOrder = null;

    // 1. Connect to Socket
    const socket = io(SOCKET_URL, {
        transports: ['websocket'],
        reconnection: true
    });

    socket.on('connect', () => {
        console.log('✅ Connected to Socket.IO server');
    });

    socket.on('order_created', (payload) => {
        console.log('📩 Received order_created:', payload);
        if (payload.id && payload.order_number) {
            orderCreatedReceived = true;
            console.log('   ✔ Payload validation passed (id, order_number present)');
        } else {
            console.log('   ❌ Payload validation failed');
        }
    });

    socket.on('analytics_order_update', (payload) => {
        console.log('📩 Received analytics_order_update:', payload);
        analyticsUpdateReceived = true;
    });

    // Wait a bit for connection
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
        // 2. Create a test order
        console.log('🚀 Creating test order via API...');
        
        // We first need a customer
        const customersRes = await axios.get(`${API_URL}/customers`);
        // customerController.getAllCustomers returns array directly
        const customer = Array.isArray(customersRes.data) ? customersRes.data[0] : customersRes.data.data[0];
        
        if (!customer) {
            throw new Error('No customers found in database to create order');
        }

        // We also need an inventory item
        const inventoryRes = await axios.get(`${API_URL}/inventory/ledger`);
        // inventoryController.getAssetLedger returns { success: true, data: [...] }
        const asset = inventoryRes.data.data ? inventoryRes.data.data[0] : inventoryRes.data[0];

        if (!asset) {
            throw new Error('No inventory assets found in database');
        }

        const payload = {
            customer: {
                name: "Test Runner",
                email: "test@system.net",
                phone: "1234567890",
                verificationCode: "DEV_BYPASS"
            },
            shipping: {
                street: "123 Logic Gate",
                city: "Metropolis"
            },
            items: [
                {
                    asset_id: asset.id || asset.inventory_id,
                    product_name: asset.asset_name,
                    quantity: 1,
                    unit_price: asset.unit_price || 100
                }
            ]
        };

        const res = await axios.post(`${API_URL}/orders/create`, payload);
        testOrder = res.data.data;
        console.log('✅ Order created successfully:', testOrder.order_number);

        // 3. Wait for events
        console.log('⏳ Waiting for real-time events...');
        await new Promise(resolve => setTimeout(resolve, 5000));

        // 4. Final assertions
        console.log('\n--- TEST RESULTS ---');
        console.log(`order_created received: ${orderCreatedReceived ? '✅ YES' : '❌ NO'}`);
        console.log(`analytics_order_update received: ${analyticsUpdateReceived ? '✅ YES' : '❌ NO'}`);

        if (orderCreatedReceived && analyticsUpdateReceived) {
            console.log('\n🏁 SUCCESS: ALL REAL-TIME SIGNALS VERIFIED');
            process.exit(0);
        } else {
            console.log('\n🚨 FAILURE: MISSING REAL-TIME SIGNALS');
            process.exit(1);
        }

    } catch (error) {
        console.error('❌ Test failed with error:', error.message);
        if (error.response) {
            console.error('   Response data:', error.response.data);
        }
        process.exit(1);
    }
}

runTest();
