require('dotenv').config();
const { sequelize } = require('../src/config/database');

async function dropConstraint() {
    try {
        console.log('Dropping severity_check constraint...');
        await sequelize.query('ALTER TABLE "risk_records" DROP CONSTRAINT IF EXISTS "severity_check"');
        console.log('Successfully dropped severity_check constraint.');
        process.exit(0);
    } catch (err) {
        console.error('Failed to drop constraint:', err);
        process.exit(1);
    }
}

dropConstraint();
