require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function repairOrderItems() {
    try {
        console.log('Repairing order_items table schema...');

        const columnsToAdd = [
            { name: 'quantity_fulfilled', type: 'INTEGER DEFAULT 0' },
            { name: 'quantity_returned', type: 'INTEGER DEFAULT 0' },
            { name: 'discount_percent', type: 'DECIMAL(5, 2) DEFAULT 0' },
            { name: 'discount_amount', type: 'DECIMAL(10, 2) DEFAULT 0' },
            { name: 'warehouse_location', type: 'VARCHAR(100)' },
            { name: 'picked_at', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'packed_at', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'picked_by', type: 'UUID' },
            { name: 'packed_by', type: 'UUID' },
            { name: 'fulfillment_status', type: "VARCHAR(30) DEFAULT 'pending'" },
            { name: 'created_at', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' }
        ];

        for (const col of columnsToAdd) {
            try {
                await sequelize.query(`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS ${col.name} ${col.type};`);
                console.log(`Column ${col.name} added or already exists.`);
            } catch (err) {
                console.warn(`Warning adding column ${col.name}: ${err.message}`);
            }
        }

        console.log('Order items table repair completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error repairing order_items table:', error);
        process.exit(1);
    }
}

repairOrderItems();
