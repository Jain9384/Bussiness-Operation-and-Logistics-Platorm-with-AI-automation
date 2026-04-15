const { sequelize, models } = require('./src/config/database');

async function fix() {
    try {
        console.log('--- Database Schema Hardening (Surgical Force) ---');

        // 1. Force sync the targeted models to resolve UUID mismatches
        // This is necessary because 'alter: true' fails on INTEGER -> UUID transitions.
        const modelsToForceSet = [
            'OrderRiskAssessment', 
            'SupplierPerformance', 
            'StockMovement',
            'OrderRiskEmbedding'
        ];

        for (const modelName of modelsToForceSet) {
            if (models[modelName]) {
                console.log(`Force-syncing ${modelName}...`);
                await models[modelName].sync({ force: true });
            } else {
                console.warn(`Warning: Model ${modelName} not found in database registry.`);
            }
        }

        // 2. Perform a final 'alter' sync on the rest of the database for consistency
        console.log('Finalizing global schema alignment (alter: true)...');
        await sequelize.sync({ alter: true });

        console.log('--- Surgical Fix Completed Successfully ---');
        process.exit(0);
    } catch (error) {
        console.error('--- Surgical Fix FAILED ---');
        console.error(error.message);
        process.exit(1);
    }
}

fix();
