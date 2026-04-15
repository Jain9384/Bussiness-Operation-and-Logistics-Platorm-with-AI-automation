const { sequelize } = require('../src/config/database');
const Order = require('../src/models/Order');
const OrderStatusHistory = require('../src/models/OrderStatusHistory');

async function fixSchema() {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Connected to database.');

        console.log('Truncating orders table to allow clean schema update...');
        try {
            await sequelize.query('TRUNCATE TABLE orders CASCADE;');
            console.log('Orders table truncated.');
        } catch (err) {
            console.warn('Could not truncate orders (might not exist), continuing...', err.message);
        }

        console.log('Syncing Order model (alter: true)...');
        await Order.sync({ alter: true });
        console.log('Order table updated.');

        console.log('Syncing OrderStatusHistory model (alter: true)...');
        await OrderStatusHistory.sync({ alter: true });
        console.log('OrderStatusHistory table updated.');

        console.log('Schema update complete.');
        process.exit(0);
    } catch (error) {
        console.error('Schema update failed:', error);
        process.exit(1);
    }
}

fixSchema();
