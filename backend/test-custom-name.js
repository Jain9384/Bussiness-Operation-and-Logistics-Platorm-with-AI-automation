const axios = require('axios');

async function testOrder() {
    try {
        const payload = {
            customer: {
                name: 'Jane Smith Custom Name',
                email: 'janesmith@test.com',
                emailVerified: true,
                verificationCode: '123456'
            },
            shipping: {
                street: '456 Test Blvd',
                city: 'Testville'
            },
            items: [{
                sku: 'TEST-SKU-NEW',
                name: 'Test Product 2',
                quantity: 2,
                unitPrice: 50.00,
                total: 100.00
            }],
            manifestValue: 100.00,
            tax_amount: 18.00,
            gst_percentage: 18,
            subtotal: 100.00,
            status: 'confirmed'
        };

        const res = await axios.post('http://localhost:5001/api/orders/create', payload);
        console.log('Success!', res.data);
    } catch (err) {
        console.error('Error:', err.response?.data || err.message);
    }
}

testOrder();
