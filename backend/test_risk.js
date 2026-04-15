require('dotenv').config();
const { sequelize, Order, DeliveryRisk, OrderItem } = require('./src/config/database');
const deliveryRiskEngine = require('./src/services/deliveryRiskService');

async function test() {
    try {
        console.log('Testing calculateRisk...');
        const riskData = await deliveryRiskEngine.calculateRisk(35, 'New York, NY', 'LOW');
        console.log('Resulting Risk Data:', JSON.stringify(riskData, null, 2));

        console.log('Writing to generic text output...');
        require('fs').writeFileSync('final_test_output.txt', JSON.stringify(riskData, null, 2));

        console.log('Testing completed successfully.');
    } catch (err) {
        console.error('Error during test:', err);
    } finally {
        await sequelize.close();
    }
}

test();
