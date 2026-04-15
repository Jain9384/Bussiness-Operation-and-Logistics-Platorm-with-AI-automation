require('dotenv').config();
const { sequelize, Order, DeliveryRisk, OrderItem } = require('./src/config/database');
const deliveryRiskEngine = require('./src/services/deliveryRiskService');

async function triggerManual() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Connected.');

        const order = await Order.findOne({
            where: { order_id: 35 },
            include: [{ model: OrderItem, as: 'items' }]
        });

        if (!order) {
            console.error('Order #35 not found.');
            return;
        }

        console.log(`Processing Order #${order.order_id} (${order.order_number})...`);

        // Extract address string
        const sa = order.shipping_address || {};
        const destStr = typeof sa === 'string' ? sa : `${sa.street || ''}, ${sa.city || ''}, ${sa.state || ''} ${sa.zip || ''}`;
        console.log(`Destination: ${destStr}`);

        // Determine sensitivity
        const items = order.items || [];
        const hasFragile = items.some(i => ['electronics', 'glass', 'sensors', 'high-value'].some(k => (i.product_name || '').toLowerCase().includes(k)));
        const sensitivity = hasFragile ? 'HIGH' : 'LOW';
        console.log(`Sensitivity: ${sensitivity}`);

        console.log('Calculating risk...');
        const riskData = await deliveryRiskEngine.calculateRisk(order.order_id, destStr, sensitivity);

        console.log('Risk Data calculated:');
        console.log(JSON.stringify(riskData, null, 2));

        console.log('Saving to database...');
        await DeliveryRisk.upsert({ ...riskData, order_id: order.order_id });
        console.log('Entry upserted.');

        console.log('✅ Manual trigger successful!');

    } catch (err) {
        console.error('Manual trigger failed:', err.message);
        if (err.response) console.error('API Error details:', err.response.data);
    } finally {
        await sequelize.close();
    }
}

triggerManual();
