require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function repairInventory() {
    try {
        console.log('Repairing inventory table schema...');

        const columnsToAdd = [
            { name: 'available_quantity', type: 'INTEGER DEFAULT 0' },
            { name: 'reserved_quantity', type: 'INTEGER DEFAULT 0' },
            { name: 'status', type: "VARCHAR(20) DEFAULT 'In Stock'" },
            { name: 'category', type: "VARCHAR(50) DEFAULT 'general'" },
            { name: 'price', type: 'DECIMAL(10, 2) DEFAULT 0.00' },
            { name: 'cost', type: 'DECIMAL(10, 2) DEFAULT 0.00' },
            { name: 'supplier_name', type: "VARCHAR(255) DEFAULT 'Unknown Supplier'" },
            { name: 'reorder_threshold', type: 'INTEGER DEFAULT 10' },
            { name: 'last_restocked_at', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'auto_reorder_enabled', type: 'BOOLEAN DEFAULT false' },
            { name: 'demand_forecast', type: 'JSONB DEFAULT \'{}\'' },
            { name: 'seasonality_factor', type: 'DECIMAL(3, 2) DEFAULT 1.00' },
            { name: 'lead_time_days', type: 'INTEGER DEFAULT 7' },
            { name: 'created_at', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' },
            { name: 'updated_at', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' }
        ];

        for (const col of columnsToAdd) {
            try {
                await sequelize.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS ${col.name} ${col.type};`);
                console.log(`Column ${col.name} added or already exists.`);
            } catch (err) {
                console.warn(`Warning adding column ${col.name}: ${err.message}`);
            }
        }

        // Sync available_quantity with current_stock for any existing records
        await sequelize.query(`
            UPDATE inventory 
            SET available_quantity = current_stock 
            WHERE available_quantity = 0 AND current_stock > 0;
        `);

        console.log('Inventory table repair completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error repairing inventory table:', error);
        process.exit(1);
    }
}

repairInventory();
