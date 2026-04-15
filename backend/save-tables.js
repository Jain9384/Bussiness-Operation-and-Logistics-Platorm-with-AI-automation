const fs = require('fs');
const { sequelize } = require('./src/config/database');
async function q() {
    try {
        const tables = await sequelize.getQueryInterface().showAllTables();
        fs.writeFileSync('all_tables.json', JSON.stringify(tables, null, 2));
        console.log('Tables saved to all_tables.json');
    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        process.exit(0);
    }
}
q();
