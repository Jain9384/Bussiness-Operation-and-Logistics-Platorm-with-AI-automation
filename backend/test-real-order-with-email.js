// Test real order creation with all required fields
const axios = require('axios');

async function testRealOrderWithEmail() {
    console.log('🧪 Testing REAL Order Creation with Email Notification\n');

    const orderData = {
        order_number: 'ORDER-EMAIL-' + Date.now(),
        customer_name: 'John Doe',
        customer_email: 'johnjain2002@gmail.com',
        customer_phone: '+91 9876543210',
        pickup_address: 'Warehouse, Gate 3, Mumbai',
        delivery_address: '123 Test Street, Apartment 4B, Mumbai, Maharashtra 400001',
        package_type: 'Electronics',
        weight_kg: 2.5,
        priority: 'normal',
        status: 'created', // Initial status
        items: [  // REQUIRED FIELD!
            {
                product_id: 1,
                product_name: 'Wireless Mouse',
                quantity: 2,
                unit_price: 599,
                total_price: 1198
            },
            {
                product_id: 2,
                product_name: 'USB-C Cable',
                quantity: 3,
                unit_price: 149,
                total_price: 447
            }
        ],
        subtotal: 1645, // REQUIRED field
        tax: 295,
        shipping_cost: 60,
        total_amount: 2000, // REQUIRED field
        estimated_delivery_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    };

    try {
        console.log('📦 Creating order with data:');
        console.log('   Customer Email:', orderData.customer_email);
        console.log('   Order Number:', orderData.order_number);
        console.log('   Total Amount:', orderData.total_amount);
        console.log('');

        const response = await axios.post('http://localhost:5000/api/orders', orderData);

        if (response.data.success) {
            const createdOrder = response.data.data;
            console.log('✅ Order Created Successfully!');
            console.log('   Order ID:', createdOrder.order_id);
            console.log('   Order Number:', createdOrder.order_number);
            console.log('   Customer Email:', createdOrder.customer_email);
            console.log('');
            console.log('📧 EMAIL STATUS:');
            console.log('   If email was sent, you should see in backend logs:');
            console.log('   "✅ Order confirmation email sent to johnjain2002@gmail.com"');
            console.log('');
            console.log('📬 CHECK YOUR EMAIL INBOX NOW!');
            console.log('   Email: johnjain2002@gmail.com');
            console.log('   Subject: "🎉 Order Confirmed – ' + createdOrder.order_number + '"');
            console.log('');

            // Now test updating the order status
            console.log('═══════════════════════════════════════════════════');
            console.log('🔄 Now testing ORDER UPDATE (status change)...\n');

            const updateResponse = await axios.put(`http://localhost:5000/api/orders/${createdOrder.order_id}`, {
                status: 'confirmed'
            });

            if (updateResponse.data.success) {
                console.log('✅ Order Status Updated to "confirmed"');
                console.log('');
                console.log('📧 EMAIL STATUS:');
                console.log('   If email was sent, you should see in backend logs:');
                console.log('   "✅ Order confirmed notification sent to johnjain2002@gmail.com"');
                console.log('');
                console.log('📬 CHECK FOR SECOND EMAIL!');
                console.log('   Subject: "✓ Order Confirmed – ' + createdOrder.order_number + '"');
                console.log('');
            }

        } else {
            console.log('❌ Order creation failed:', response.data.error);
        }

    } catch (error) {
        console.error('\n❌ API Error:');
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Error:', error.response.data.error);
            console.error('\n💡 Common Issues:');
            console.error('   - Missing required field (total_amount, etc.)');
            console.error('   - Backend server not running');
            console.error('   - Database connection issue');
        } else {
            console.error('   Message:', error.message);
        }
        console.error('');
    }
}

testRealOrderWithEmail();
