const axios = require('axios');

async function testRealOrderEmail() {
    console.log('🧪 Testing REAL order creation with EMAIL notification...\n');

    try {
        // Create a test order - this will trigger automatic email
        const orderData = {
            order_number: `TEST-${Date.now()}`,
            customer_name: 'John Doe',
            customer_phone: '+91 98765 43210',
            customer_email: 'johnjain2002@gmail.com', // YOUR EMAIL
            pickup_address: '123 Warehouse St, Mumbai',
            pickup_lat: 19.0760,
            pickup_lng: 72.8777,
            delivery_address: '456 Customer Ave, Apartment 4B, Mumbai, Maharashtra 400001',
            delivery_lat: 19.0896,
            delivery_lng: 72.8656,
            priority: 'normal',
            package_type: 'Electronics',
            weight_kg: 2.5,
            estimated_delivery_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
            notes: 'Test order for email notification',
            inventory_id: 1 // Assuming inventory item exists
        };

        console.log('📦 Creating order...');
        const response = await axios.post('http://localhost:5000/api/orders', orderData);

        if (response.data.success) {
            console.log('✅ Order created successfully!');
            console.log(`   Order ID: ${response.data.data.order_id}`);
            console.log(`   Order Number: ${response.data.data.order_number}`);
            console.log('\n📧 EMAIL NOTIFICATION:');
            console.log('   If SMTP is configured correctly, an email was sent to:');
            console.log(`   ✉️  ${orderData.customer_email}`);
            console.log('\n🎯 Check your inbox for "Order Confirmed" email!');
            console.log('   Email should have:');
            console.log('   - Green header with "Order Confirmed" title');
            console.log('   - Order details and items');
            console.log('   - Expected delivery date');
            console.log('   - Track Order button\n');
        } else {
            console.log('❌ Order creation failed:', response.data.error);
        }

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        console.log('\n💡 Make sure:');
        console.log('   1. Backend server is running on port 5000');
        console.log('   2. Inventory item with ID 1 exists (or change inventory_id)');
        console.log('   3. SMTP is configured in .env file\n');
    }
}

testRealOrderEmail();
