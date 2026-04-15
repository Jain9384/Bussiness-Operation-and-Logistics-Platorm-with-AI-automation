const { sequelize, Order, Risk } = require('./backend/src/config/database');
const riskDetectionService = require('./backend/src/services/riskDetectionService');

async function testOrderRisk() {
    let dummyOrder, risk;
    try {
        console.log('Connecting to database...');
        sequelize.options.logging = false;
        await sequelize.authenticate();

        dummyOrder = await Order.create({
            order_number: 'RISK-TEST-001',
            customer_name: 'Test Delivery',
            status: 'CONFIRMED',
            total_amount: 1500,
            customer_id: 1,
            tax_amount: 100,
            subtotal: 1400,
            shipping_address: { 
                street: 'MG Road', 
                city: 'Bangalore', 
                state: 'Karnataka', 
                zip: '560001' 
            }
        });

        const items = [{
            product_name: 'Test Electronics',
            quantity: 2,
            unitPrice: 700,
            total: 1400
        }];

        console.log(`\n▶ TESTING ORDER RISK FOR: ${dummyOrder.order_number}`);
        console.log(`Destination: ${dummyOrder.shipping_address.street}, ${dummyOrder.shipping_address.city}`);

        risk = await riskDetectionService.analyzeOrderRisk(dummyOrder, items);

        if (risk) {
            console.log(`\n✅ RISK GENERATED SUCCESSFULLY:`);
            console.log(`Type: ${risk.risk_type}`);
            console.log(`Level: ${risk.risk_level}`);
            console.log(`Score: ${risk.risk_score}`);
            console.log(`Reason: ${risk.reason}`);
            console.log(`Action: ${risk.suggested_action}`);
            console.log(`Metadata present: ${Object.keys(risk.metadata).join(', ')}`);
        } else {
            console.error('\n❌ Failed to generate risk.');
        }

    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        // Cleanup
        if (risk) {
            try { await Risk.destroy({ where: { id: risk.id } }); } catch(err){}
        }
        if (dummyOrder) {
            try { await Order.destroy({ where: { order_id: dummyOrder.order_id || dummyOrder.id }}); } catch(err){}
        }
        await sequelize.close();
    }
}

testOrderRisk();
