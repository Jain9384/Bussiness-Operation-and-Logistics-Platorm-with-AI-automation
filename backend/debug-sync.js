require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function debugSync() {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Authentication successful.');

        console.log('Syncing database (force: true)...');
        await sequelize.sync({ force: true, logging: console.log });
        console.log('Sync successful.');
    } catch (err) {
        console.error('Sync failed:', err);
    } finally {
        await sequelize.close();
    }
}

debugSync();
