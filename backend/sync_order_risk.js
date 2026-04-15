require('dotenv').config();
const { sequelize, models } = require('./src/config/database');

async function syncOrderRisks() {
    try {
        await sequelize.authenticate();
        console.log('DB Connected.');

        // Recreate OrderRisk safely 
        await models.OrderRisk.sync({ alter: true });
        console.log('Successfully created/sync order_risks table architecture natively.');
        
    } catch (err) {
        console.error('Failed to sync order_risks:', err.message);
    } finally {
        process.exit();
    }
}
syncOrderRisks();
