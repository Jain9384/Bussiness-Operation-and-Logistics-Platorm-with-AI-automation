const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { sequelize, User, Order, Event, Alert, Employee } = require('../src/config/database');

async function verify() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Verify Users
        const userCount = await User.count();
        console.log(`Users count: ${userCount}`);
        const user = await User.findOne();
        if (user) console.log('Sample User:', user.toJSON());

        // Verify Orders
        const orderCount = await Order.count();
        console.log(`Orders count: ${orderCount}`);
        if (orderCount > 0) {
            const order = await Order.findOne({ include: 'assigned_employee' });
            console.log('Sample Order with Employee:', order ? JSON.stringify(order.toJSON(), null, 2) : 'None');
        }

        // Verify Events
        const eventCount = await Event.count();
        console.log(`Events count: ${eventCount}`);

        console.log('Verification passed: Models can read from database.');
    } catch (error) {
        console.error('Unable to connect or query:', error);
    } finally {
        await sequelize.close();
    }
}

verify();
