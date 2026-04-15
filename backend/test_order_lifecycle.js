const axios = require('axios');
const fs = require('fs');
const jwt = require('jsonwebtoken');

async function runTest() {
    const token = jwt.sign(
        { id: 1, email: 'admin@example.com', role: 'admin' },
        'your-jwt-secret-key',
        { expiresIn: '1h' }
    );

    const payload = {
        customer_name: 'Test Setup User',
        items: [
            {
                product_id: 1,
                product_name: 'Test Product 1',
                quantity: 1,
                unit_price: 100
            }
        ]
    };

    try {
        const res = await axios.post('http://localhost:5001/api/orders/lifecycle', payload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        fs.writeFileSync('test_output.json', JSON.stringify({ success: res.data }, null, 2));
    } catch (e) {
        fs.writeFileSync('test_output.json', JSON.stringify({ error: e.response?.data || e.message }, null, 2));
    }
}

runTest();
