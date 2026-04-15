const { sequelize } = require('./backend/src/models');
const predictionJobs = require('./backend/src/jobs/predictionJobs');
const logger = require('./backend/src/utils/logger');

async function runPredictions() {
    try {
        console.log('🔄 Manually triggering prediction generation...');
        await predictionJobs.generateDailyPredictions();
        console.log('✅ Prediction generation completed successfully.');
        
        const { SalesPrediction } = require('./backend/src/models');
        const count = await SalesPrediction.count();
        console.log(`📊 Current SalesPrediction record count: ${count}`);
        
        process.exit(0);
    } catch (err) {
        console.error('❌ Failed to generate predictions:', err);
        process.exit(1);
    }
}

runPredictions();
