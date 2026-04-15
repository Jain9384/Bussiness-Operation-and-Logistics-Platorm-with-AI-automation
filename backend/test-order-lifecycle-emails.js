// Comprehensive test for all order lifecycle emails
const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
const TEST_EMAIL = 'johnjain2002@gmail.com';

async function testCompleteOrderLifecycle() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  TESTING COMPLETE ORDER LIFECYCLE WITH EMAILS');
    console.log('═══════════════════════════════════════════════════════\n');

    let orderId = null;

    try {
        // STEP 1: Create Order (status: created)
        console.log('STEP 1: Creating new order...');
        console.log('----------------------------------------');

        const createResponse = await axios.post(`${API_BASE}/orders`, {
            order_number: 'LIFECYCLE-TEST-' + Date.now(),
            customer_name: 'Email Test Customer',
            customer_email: TEST_EMAIL,
            customer_phone: '+91 9876543210',
            pickup_address: 'Warehouse, Gate 3, Mumbai',
            delivery_address: '123 Test Street, Apartment 4B, Mumbai, Maharashtra 400001',
            package_type: 'Electronics',
            weight_kg: 2.5,
            priority: 'normal',
            estimated_delivery_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        });

        if (!createResponse.data.success) {
            throw new Error('Order creation failed: ' + JSON.stringify(createResponse.data));
        }

        orderId = createResponse.data.data.order_id;
        console.log('✅ Order Created Successfully!');
        console.log('   Order ID:', orderId);
        console.log('   Status:', createResponse.data.data.status);
        console.log('   📧 Email 1: ORDER CREATED should be sent now');
        console.log('   Check backend logs for: "✅ Order confirmation email sent"');
        console.log('');

        await sleep(2000);

        // STEP 2: Update to Confirmed
        console.log('STEP 2: Updating order to CONFIRMED...');
        console.log('----------------------------------------');

        const confirmedResponse = await axios.put(`${API_BASE}/orders/${orderId}`, {
            status: 'confirmed'
        });

        console.log('✅ Order Updated to CONFIRMED');
        console.log('   📧 Email 2: ORDER CONFIRMED should be sent now');
        console.log('   Check backend logs for: "✅ Order confirmed notification sent"');
        console.log('');

        await sleep(2000);

        // STEP 3: Update to Packed
        console.log('STEP 3: Updating order to PACKED...');
        console.log('----------------------------------------');

        const packedResponse = await axios.put(`${API_BASE}/orders/${orderId}`, {
            status: 'packed'
        });

        console.log('✅ Order Updated to PACKED');
        console.log('   📧 Email 3: ORDER PACKED should be sent now');
        console.log('   Check backend logs for: "✅ Order packed notification sent"');
        console.log('');

        await sleep(2000);

        // STEP 4: Update to Shipped
        console.log('STEP 4: Updating order to SHIPPED...');
        console.log('----------------------------------------');

        const shippedResponse = await axios.put(`${API_BASE}/orders/${orderId}`, {
            status: 'shipped',
            tracking_number: 'TRACK1234567890',
            carrier: 'Blue Dart Express',
            tracking_url: 'https://www.bluedart.com/tracking?id=TRACK1234567890'
        });

        console.log('✅ Order Updated to SHIPPED');
        console.log('   📧 Email 4: ORDER SHIPPED should be sent now');
        console.log('   Check backend logs for: "✅ Shipping notification sent"');
        console.log('');

        await sleep(2000);

        // STEP 5: Update to Delivered
        console.log('STEP 5: Updating order to DELIVERED...');
        console.log('----------------------------------------');

        const deliveredResponse = await axios.put(`${API_BASE}/orders/${orderId}`, {
            status: 'delivered',
            actual_delivery_time: new Date().toISOString()
        });

        console.log('✅ Order Updated to DELIVERED');
        console.log('   📧 Email 5: ORDER DELIVERED should be sent now');
        console.log('   Check backend logs for: "✅ Delivery confirmation sent"');
        console.log('');

        console.log('═══════════════════════════════════════════════════════');
        console.log('  TEST COMPLETE!');
        console.log('═══════════════════════════════════════════════════════');
        console.log('');
        console.log('📬 CHECK YOUR EMAIL INBOX NOW!');
        console.log('   Email: ' + TEST_EMAIL);
        console.log('');
        console.log('You should have received 5 emails:');
        console.log('   1. 🎉 Order Confirmed (Created)');
        console.log('   2. ✓  Order Confirmed');
        console.log('   3. 📦 Order Packed');
        console.log('   4. 🚚 Order Shipped');
        console.log('   5. 🎉 Order Delivered');
        console.log('');
        console.log('📋 Order ID for reference: ' + orderId);
        console.log('');

    } catch (error) {
        console.error('\n❌ ERROR OCCURRED:');
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Error:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('   Message:', error.message);
        }
        console.error('');

        if (orderId) {
            console.error('   Partial Order ID:', orderId);
        }
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the test
testCompleteOrderLifecycle();
