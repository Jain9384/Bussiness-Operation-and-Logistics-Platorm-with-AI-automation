const { sequelize } = require('./backend/src/config/database');

async function describeTable() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('inventory_history');
        console.log('Table Information for inventory_history:');
        Object.keys(tableInfo).forEach(col => {
            console.log(`COLUMN_NAME: ${col}`);
        });
        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

describeTable();
