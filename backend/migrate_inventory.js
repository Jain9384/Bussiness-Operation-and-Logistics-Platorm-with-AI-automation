const { sequelize } = require('./src/config/database');

async function migrate() {
    try {
        await sequelize.authenticate();
        console.log('Database connected. Adding missing columns to inventory table...\n');

        const columns = [
            { name: 'auto_reorder_enabled', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS auto_reorder_enabled BOOLEAN DEFAULT false' },
            { name: 'supplier_name', sql: "ALTER TABLE inventory ADD COLUMN IF NOT EXISTS supplier_name VARCHAR(255) DEFAULT 'Unknown Supplier'" },
            { name: 'demand_forecast', sql: "ALTER TABLE inventory ADD COLUMN IF NOT EXISTS demand_forecast JSONB DEFAULT '{}'" },
            { name: 'seasonality_factor', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS seasonality_factor DECIMAL(3,2) DEFAULT 1.00' },
            { name: 'lead_time_days', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS lead_time_days INTEGER DEFAULT 7' },
            { name: 'embedding', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS embedding JSONB' },
            { name: 'min_stock', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS min_stock INTEGER DEFAULT 10' },
            { name: 'max_stock', sql: 'ALTER TABLE inventory ADD COLUMN IF NOT EXISTS max_stock INTEGER DEFAULT 1000' },
        ];

        for (const col of columns) {
            try {
                await sequelize.query(col.sql);
                console.log(`  ✓ Added column: ${col.name}`);
            } catch (e) {
                if (e.message.includes('already exists')) {
                    console.log(`  - Column already exists: ${col.name}`);
                } else {
                    console.error(`  ✗ Error adding ${col.name}: ${e.message}`);
                }
            }
        }

        // Update min_stock from reorder_threshold where not set
        await sequelize.query('UPDATE inventory SET min_stock = reorder_threshold WHERE min_stock = 10 AND reorder_threshold > 10');
        // Update max_stock to be ~3x current_stock for reasonable defaults
        await sequelize.query('UPDATE inventory SET max_stock = GREATEST(current_stock * 3, 100) WHERE max_stock = 1000');
        console.log('\n  ✓ Updated min_stock and max_stock with reasonable defaults');

        // Verify
        const [rows] = await sequelize.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'inventory' ORDER BY ordinal_position");
        console.log('\nAll inventory columns now:', rows.map(r => r.column_name).join(', '));

        // Test the API query
        const [test] = await sequelize.query('SELECT * FROM inventory LIMIT 1');
        console.log('\nTest query succeeded. Sample keys:', Object.keys(test[0] || {}).join(', '));

    } catch (error) {
        console.error('Migration error:', error.message);
    } finally {
        await sequelize.close();
    }
}

migrate();
