const { Order } = require('./src/models');
const database = require('./src/config/database');
const { Op } = require('sequelize');

async function testFetchAnalytics() {
    try {
        await database.initialize({ alter: false });
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        console.log('Testing analytics fetch with order_id...');
        const orders = await Order.findAll({
            where: {
                created_at: { [Op.gte]: sixMonthsAgo }
            },
            attributes: ['order_id', 'customer_name', 'total_amount', 'status', 'created_at'],
            limit: 5,
            raw: true
        });
        console.log('SUCCESS:', orders.length);
    } catch (err) {
        console.error('CAUGHT ERROR:', err.message);
    } finally {
        process.exit();
    }
}

testFetchAnalytics();
