// Test email via the RUNNING backend server API
const axios = require('axios');

async function testViaAPI() {
    console.log('🧪 Testing Email via Running Backend Server API\n');

    try {
        // Create test order via API - this uses the running server's SMTP
        const response = await axios.post('http://localhost:5000/api/orders', {
            order_number: 'EMAIL-TEST-' + Date.now(),
            customer_name: 'Test User',
            customer_email: 'johnjain2002@gmail.com',
            customer_phone: '+91 9876543210',
            pickup_address: 'Mumbai Warehouse, Gate 3',
            pickup_lat: 19.0760,
            pickup_lng: 72.8777,
            delivery_address: '123 Test Street, Apartment 4B, Mumbai, Maharashtra 400001',
            delivery_lat: 19.0896,
            delivery_lng: 72.8656,
            priority: 'normal',
            package_type: 'Electronics',
            weight_kg: 2.5,
            estimated_delivery_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        });

        if (response.data.success) {
            console.log('✅ Order created successfully!');
            console.log('   Order ID:', response.data.data.order_id);
            console.log('   Order Number:', response.data.data.order_number);
            console.log('\n📧 Email should have been sent by the backend server!');
            console.log('   Check backend terminal for email confirmation message.');
            console.log('\n📬 If SMTP is working on the server, email was sent to:');
            console.log('   johnjain2002@gmail.com\n');
        }

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        console.error('\nThis means the backend server may not be running properly.');
        console.error('Check the backend terminal for errors.\n');
    }
}

testViaAPI();
