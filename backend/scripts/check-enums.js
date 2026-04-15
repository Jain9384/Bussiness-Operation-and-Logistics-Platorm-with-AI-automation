require('dotenv').config();
const { sequelize } = require('../src/config/database');

async function check() {
    try {
        const [results] = await sequelize.query(`
            SELECT n.nspname as schema, t.typname as type, e.enumlabel as value 
            FROM pg_type t 
            JOIN pg_enum e ON t.oid = e.enumtypid 
            JOIN pg_namespace n ON n.oid = t.typnamespace 
            WHERE t.typname LIKE 'enum_risk_records%' 
            ORDER BY n.nspname, t.typname, e.enumsortorder
        `);
        console.log(JSON.stringify(results, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
