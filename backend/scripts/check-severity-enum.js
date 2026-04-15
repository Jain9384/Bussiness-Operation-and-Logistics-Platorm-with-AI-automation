require('dotenv').config();
const { sequelize } = require('../src/config/database');

async function check() {
    try {
        const [results] = await sequelize.query(`
            SELECT e.enumlabel as value 
            FROM pg_type t 
            JOIN pg_enum e ON t.oid = e.enumtypid 
            WHERE t.typname = 'enum_risk_records_severity'
        `);
        console.log('Severity Enum Values:', results.map(r => r.value));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
