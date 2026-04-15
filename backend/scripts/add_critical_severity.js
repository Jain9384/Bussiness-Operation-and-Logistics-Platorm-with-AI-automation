const { sequelize } = require('../src/config/database');

async function updateSeverityEnum() {
    try {
        console.log('Updating risk_records severity enum...');

        // Add IF NOT EXISTS for PG 12+
        await sequelize.query("ALTER TYPE \"enum_risk_records_severity\" ADD VALUE IF NOT EXISTS 'critical'");

        console.log('Successfully added critical severity level to database enum.');
        process.exit(0);
    } catch (error) {
        console.error('Failed to update enum:', error);
        process.exit(1);
    }
}

updateSeverityEnum();
