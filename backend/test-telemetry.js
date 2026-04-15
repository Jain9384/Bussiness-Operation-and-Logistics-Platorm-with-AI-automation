require('dotenv').config();
const { sequelize, RiskTelemetry } = require('./src/config/database');
const riskDetectionService = require('./src/services/riskDetectionService');
const logger = require('./src/utils/logger');

async function testTelemetry() {
    try {
        console.log('Syncing database to create risk_telemetry table...');
        await RiskTelemetry.sync();
        
        console.log('\n--- TEST: Forcing Telemetry Update ---');
        await riskDetectionService.updateRiskTelemetry();

        console.log('\nFetching telemetry from DB...');
        const telemetry = await RiskTelemetry.findAll({
            order: [['created_at', 'DESC']],
            limit: 5
        });

        console.log('Recent Telemetry Points:');
        telemetry.forEach(t => {
            console.log(`- Time: ${t.created_at}, System Score: ${t.system_risk_score}, Total Risks: ${t.total_active_risks}`);
        });

        if (telemetry.length > 0) {
            console.log('\nSUCCESS! Telemetry is properly computing and saving to DB.');
        } else {
            console.log('\nWARNING! No telemetry data found.');
        }

        process.exit(0);
    } catch (e) {
        console.error('Test failed:', e);
        process.exit(1);
    }
}

testTelemetry();
