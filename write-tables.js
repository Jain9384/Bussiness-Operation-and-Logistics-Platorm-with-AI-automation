const { sequelize } = require('./backend/src/config/database');
const fs = require('fs');

async function listTables() {
    try {
        const [results] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public';
        `);
        const tables = results.map(r => r.table_name);
        fs.writeFileSync('tables_output.json', JSON.stringify(tables, null, 2));
        console.log('Tables written to tables_output.json');
        process.exit(0);
    } catch (error) {
        console.error('Error listing tables:', error);
        process.exit(1);
    }
}

listTables();
