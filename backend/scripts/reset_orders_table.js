const { sequelize } = require('../src/config/database');
const Order = require('../src/models/Order');
const OrderStatusHistory = require('../src/models/OrderStatusHistory');

async function resetOrders() {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Dropping tables...');
        try {
            await sequelize.query('DROP TABLE IF EXISTS "order_status_history" CASCADE;');
            await sequelize.query('DROP TABLE IF EXISTS "orders" CASCADE;');
            console.log('Tables dropped.');
        } catch (err) {
            console.error('Drop failed:', err);
        }

        console.log('Re-creating Order table...');
        await Order.sync({ force: true });
        console.log('Order table created.');

        console.log('Re-creating OrderStatusHistory table...');
        await OrderStatusHistory.sync({ force: true });
        console.log('OrderStatusHistory table created.');

        console.log('Reset complete.');
        process.exit(0);
    } catch (error) {
        console.error('Reset failed:', error);
        process.exit(1);
    }
}

resetOrders();
