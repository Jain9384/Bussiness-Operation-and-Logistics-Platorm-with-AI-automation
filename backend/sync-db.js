require('dotenv').config();
const { sequelize } = require('./src/config/database');
const logger = require('./src/utils/logger');

async function syncDb() {
    try {
        console.log('Starting manual database sync (alter: true)...');
        await sequelize.sync({ alter: true });
        console.log('Database schema updated successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error syncing database:', error);
        process.exit(1);
    }
}

syncDb();
