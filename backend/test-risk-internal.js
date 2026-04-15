require('dotenv').config();
const { Order, Customer, OrderItem } = require('./src/config/database');
const riskDetectionService = require('./src/services/riskDetectionService');
const logger = require('./src/utils/logger');

async function testRisk() {
    try {
        console.log('Fetching an existing order...');
        const order = await Order.findOne({ include: ['items'] });
        if (!order) {
            console.log('No order found to test.');
            process.exit(1);
        }

        console.log(`Testing with Order #${order.order_number}`);
        // Override address to Anchorage, Alaska for test purposes
        order.shipping_address = {
            street: "123 Arctic Boulevard",
            city: "Anchorage",
            state: "Alaska",
            zip: "99501"
        };

        const result = await riskDetectionService.analyzeOrderRisk(order, order.items || []);
        console.log('Risk Assessment Result:', JSON.stringify(result, null, 2));

        if (result && (result.risk_level === 'High' || result.risk_level === 'Critical')) {
            console.log('\nSUCCESS! Risk generated correctly.');
        } else {
            console.log('\nWARNING! Expected High/Critical score for Anchorage Alaska.');
        }

        process.exit(0);
    } catch (e) {
        console.error('Test failed:', e);
        process.exit(1);
    }
}

testRisk();
