const { Risk, sequelize } = require('./src/config/database');

async function syncRisk() {
    try {
        console.log('Syncing Risk model...');
        await Risk.sync({ alter: true });
        console.log('Risk table synced successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Risk sync failed:', error);
        process.exit(1);
    }
}

syncRisk();
