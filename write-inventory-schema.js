const { sequelize } = require('./backend/src/config/database');
const fs = require('fs');

async function describeInventory() {
    try {
        const [results] = await sequelize.query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'inventory';
        `);
        fs.writeFileSync('inventory_schema_output.json', JSON.stringify(results, null, 2));
        console.log('Schema written to inventory_schema_output.json');
        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

describeInventory();
