const { initialize } = require('./src/config/database');

async function syncSchema() {
    try {
        console.log('Starting schema sync with alter: true...');
        await initialize({ alter: true });
        console.log('Schema sync completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Schema sync failed:', error);
        process.exit(1);
    }
}

syncSchema();
