const { sequelize } = require('./backend/src/config/database');
const fs = require('fs');

async function describeAuditLogs() {
    try {
        const [results] = await sequelize.query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'audit_logs';
        `);
        fs.writeFileSync('audit_logs_schema_output.json', JSON.stringify(results, null, 2));
        console.log('Schema written to audit_logs_schema_output.json');
        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

describeAuditLogs();
