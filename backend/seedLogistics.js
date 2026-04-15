const { sequelize, Order, Tracking, Shipment, Logistics, Employee } = require('./src/config/database');
const logisticsService = require('./src/services/logisticsService');

async function seedLogistics() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Get some orders
        const orders = await Order.findAll({ limit: 10 });
        console.log(`Found ${orders.length} orders.`);

        for (const order of orders) {
            console.log(`Processing order ${order.order_id}...`);
            await logisticsService.updateLogistics(order.order_id);
        }

        console.log('Logistics seeding completed.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seedLogistics();
