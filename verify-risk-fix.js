const { sequelize, Order, RiskRecord } = require('./backend/src/models');
const riskDetection = require('./backend/src/services/riskDetection');

async function verify() {
    try {
        console.log('--- Verification Started ---');

        // 1. Create a high-risk order (Simulating user_id 1)
        const order = await Order.create({
            order_number: 'REALTIME-' + Date.now(),
            customer_name: 'Realtime Test',
            items: [{ product_id: 1, quantity: 50, unit_price: 300 }], // High value
            total_amount: 15000,
            risk_score: 7.5,
            risk_factors: { bulk_order: true, high_value: true },
            status: 'created'
        });
        console.log(`Created High Risk Order: ${order.order_id} (Score: ${order.risk_score})`);

        // 2. Run detection with user_id
        console.log('Triggering High Risk Order detection...');
        await riskDetection.detectHighRiskOrders('verification-test', 1);

        console.log('Detection triggered. Check websocket listener output.');

    } catch (err) {
        console.error('Verification failed:', err);
    } finally {
        // Keep alive for a bit if needed or exit
        setTimeout(() => process.exit(), 5000);
    }
}

verify();
