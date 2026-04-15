require('dotenv').config();
const { sequelize, DeliveryRisk } = require('./src/config/database');

async function syncTargeted() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Syncing DeliveryRisk model...');
        await DeliveryRisk.sync({ alter: true });
        console.log('DeliveryRisk table synced successfully.');

    } catch (err) {
        console.error('Sync failed:', err.message);
    } finally {
        await sequelize.close();
    }
}

syncTargeted();
