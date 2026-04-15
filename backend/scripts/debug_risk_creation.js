require('dotenv').config();
const { RiskRecord } = require('../src/models');
const { sequelize } = require('../src/config/database');

async function debug() {
    try {
        await sequelize.authenticate();
        console.log('DB Connected.');

        await RiskRecord.create({
            risk_type: 'delivery_delay',
            raw_score: 95,
            normalized_score: 9.5,
            severity: 'CRITICAL',
            reference_id: 'DEBUG-1',
            reference_type: 'test',
            status: 'active'
        });

        console.log('Success!');
        process.exit(0);
    } catch (err) {
        console.error('ERROR_MESSAGE:', err.message);
        process.exit(1);
    }
}

debug();
