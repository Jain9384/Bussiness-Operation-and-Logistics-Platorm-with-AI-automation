require('dotenv').config();
const axios = require('axios');
const { sequelize, Order, DeliveryRisk, Customer, Inventory, OrderItem } = require('./src/config/database');

async function run() {
    try {
        console.log('Connecting to DB...');
        await sequelize.authenticate();
        console.log('Fetching an active order or creating one...');

        // Find existing order
        let order = await Order.findOne({ where: { status: 'CONFIRMED' }, include: ['items'] });

        if (!order) {
            console.log('No order found. Creating a test order...');
            const customer = await Customer.findOne();
            order = await Order.create({
                order_number: 'ORD-TEST-999',
                customer_id: customer ? customer.customer_id : 1,
                shipping_address: { street: 'Mount Road', city: 'Chennai', state: 'Tamil Nadu', zip: '600002' },
                total_amount: 100,
                status: 'CONFIRMED'
            });
            await OrderItem.create({
                order_id: order.id || order.order_id,
                sku: 'TEST-SKU',
                product_name: 'Test Item',
                quantity: 1,
                unit_price: 100,
                total_price: 100
            });
        }

        console.log(`Using order #${order.order_id}`);

        // Trigger manual risk calculation via controller endpoint or service
        const deliveryRiskService = require('./src/services/deliveryRiskService');
        const address = `${order.shipping_address.street}, ${order.shipping_address.city}`;

        console.log(`Calculating risk for address: ${address}`);
        const result = await deliveryRiskService.calculateRisk(order.order_id, address);

        console.log('\n--- RISK CALCULATION RESULT ---');
        console.log(JSON.stringify(result, null, 2));

        console.log('\n--- VERIFICATION PASSED ---');
        process.exit(0);
    } catch (e) {
        console.error('Test failed:', e);
        process.exit(1);
    }
}

run();
