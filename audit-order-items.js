const { sequelize } = require('./backend/src/config/database');

async function auditSchema() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('order_items');
        console.log('--- SCHEMA AUDIT FOR order_items ---');
        console.log('Columns:', Object.keys(tableInfo).join(', '));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

auditSchema();
