const { sequelize } = require('./backend/src/config/database');

async function auditSchema() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('orders');
        const columns = Object.keys(tableInfo);

        console.log('--- SCHEMA AUDIT FOR orders ---');
        console.log('Columns found:', columns.join(', '));

        const suspectedMissing = ['weight_kg', 'inventory_id'];
        suspectedMissing.forEach(col => {
            if (columns.includes(col)) {
                console.log(`[OK] ${col} exists in DB`);
            } else {
                console.error(`[MISSING] ${col} is MISSING from DB!`);
            }
        });

        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

auditSchema();
