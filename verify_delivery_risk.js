const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function verify() {
    try {
        console.log('1. Logging in as admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@example.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Login successful. Token acquired.');

        const headers = { Authorization: `Bearer ${token}` };

        console.log('\n2. Creating a test order with fragile items...');
        const orderData = {
            customer_name: 'Test Risk Customer',
            shipping_address: '1600 Amphitheatre Parkway, Mountain View, CA',
            items: [
                { product_id: 1, product_name: 'High-Value Sensors', quantity: 2, unit_price: 500, total_price: 1000 }
            ],
            total_amount: 1000,
            status: 'CONFIRMED'
        };

        const createRes = await axios.post(`${API_URL}/orders`, orderData, { headers });
        const orderId = createRes.data.data.order_id || createRes.data.data.id;
        console.log(`Order created successfully. Order ID: ${orderId}`);

        console.log('\n3. Waiting 5 seconds for risk assessment engine to process...');
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log('\n4. Fetching order details to check delivery_risk...');
        const getRes = await axios.get(`${API_URL}/orders/${orderId}`, { headers });
        const order = getRes.data.data;

        if (order.delivery_risk) {
            console.log('✅ SUCCESS: Delivery risk analysis found!');
            console.log(JSON.stringify(order.delivery_risk, null, 2));
        } else {
            console.log('❌ FAILURE: No delivery risk analysis found for the order.');
        }

    } catch (err) {
        console.error('Verification failed:', err.response?.data || err.message);
    }
}

verify();
