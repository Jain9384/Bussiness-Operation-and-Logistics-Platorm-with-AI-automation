const { sequelize } = require('./backend/src/config/database');

async function auditSchema() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('inventory_history');
        const columns = Object.keys(tableInfo);

        const requiredFields = [
            'inventory_id',
            'transaction_type',
            'quantity_change',
            'quantity_before',
            'quantity_after',
            'unit_cost',
            'total_cost',
            'reference_type',
            'reference_id',
            'notes',
            'performed_by',
            'ip_address'
        ];

        console.log('--- SCHEMA AUDIT FOR inventory_history ---');
        let missing = 0;
        requiredFields.forEach(field => {
            if (columns.includes(field)) {
                console.log(`[OK] ${field}`);
            } else {
                console.error(`[MISSING] ${field} !!!`);
                missing++;
            }
        });

        console.log(`Audit complete. Missing fields: ${missing}`);
        process.exit(missing === 0 ? 0 : 1);
    } catch (error) {
        console.error('Error during audit:', error);
        process.exit(1);
    }
}

auditSchema();
