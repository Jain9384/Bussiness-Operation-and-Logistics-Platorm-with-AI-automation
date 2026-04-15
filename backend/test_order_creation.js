require('dotenv').config();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const { Order } = require('./src/models');
const { sequelize } = require('./src/config/database');

async function test() {
    try {
        await sequelize.authenticate();
        sequelize.options.logging = false;

        const token = jwt.sign(
            { id: 1, email: 'admin@example.com', role: 'admin' },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '1h' }
        );

        const payload = {
            customer_name: 'Direct API Test',
            customer_email: null,
            items: [{ product_id: 'c2f3b97b-91c2-40f4-a82d-8302f306e08c', product_name: 'Test Setup', quantity: 1, unit_price: 100 }],
        };

        console.log('Sending POST to lifecycle...');
        const res = await axios.post('http://localhost:5001/api/orders/lifecycle', payload, {
            headers: { Authorization: 'Bearer ' + token }
        });
        console.log('API RESPONSE SUCCESS:', res.data.success);

        const check = await Order.findOne({ where: { order_number: res.data.data.order_number } });
        console.log('DB VERIFIED:', check ? check.order_number : 'MISSING FROM DB');
        process.exit(0);
    } catch (e) {
        console.error('API ERROR RESPONSE:', e.response?.data || e.message);
        process.exit(1);
    }
}
test();
