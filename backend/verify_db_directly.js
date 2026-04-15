require('dotenv').config();
const { sequelize, DeliveryRisk, Order } = require('./src/config/database');

async function verify() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Connected.');

        const riskCount = await DeliveryRisk.count();
        console.log(`Total Delivery Risk Entries: ${riskCount}`);

        if (riskCount > 0) {
            const latestRisks = await DeliveryRisk.findAll({
                limit: 5,
                order: [['last_evaluated', 'DESC']],
                include: [{ model: Order, as: 'order' }]
            });

            console.log('\n--- LATEST 5 DELIVERY RISKS ---');
            latestRisks.forEach(risk => {
                console.log(`Order #${risk.order_id} (${risk.order?.order_number || 'N/A'}): Score ${risk.risk_score} [${risk.risk_level}] - Sensitivity: ${risk.inventory_sensitivity}`);
                console.log(`   Weather: ${risk.weather_condition}, Temp: ${risk.weather_temp}°C`);
                console.log(`   Traffic Delay: ${risk.traffic_delay_mins}m`);
                console.log(`   Distance: ${risk.distance_km}km`);
                console.log('-----------------------------------');
            });
        } else {
            console.log('No risk entries found. Attempting to trigger one for existing order...');
            const firstOrder = await Order.findOne();
            if (firstOrder) {
                console.log(`Found order #${firstOrder.order_id}. You should run the backend or wait for the cron/controller to trigger.`);
            }
        }

    } catch (err) {
        console.error('Verification failed:', err.message);
    } finally {
        await sequelize.close();
    }
}

verify();
