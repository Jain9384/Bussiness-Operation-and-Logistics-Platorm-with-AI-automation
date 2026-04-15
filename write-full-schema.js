const { sequelize } = require('./backend/src/config/database');
const fs = require('fs');

async function describeTable() {
    try {
        const [results] = await sequelize.query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'inventory_history';
        `);
        fs.writeFileSync('full_schema_output.json', JSON.stringify(results, null, 2));
        console.log('Schema written to full_schema_output.json');
        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

describeTable();
