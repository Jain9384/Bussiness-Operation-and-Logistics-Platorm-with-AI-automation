const { AssetLedger } = require('../src/models');

async function sync() {
    try {
        console.log('Starting targeted synchronization for AssetLedger...');
        await AssetLedger.sync({ alter: true });
        console.log('AssetLedger synchronized successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Synchronization failed:', error);
        process.exit(1);
    }
}

sync();
