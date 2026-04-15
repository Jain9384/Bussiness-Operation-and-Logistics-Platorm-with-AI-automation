const { sequelize } = require('./src/config/database');

async function migrate() {
    try {
        await sequelize.authenticate();
        console.log('Database connected. Adding missing columns to orders table...\n');

        const columns = [
            // Customer reference
            { name: 'customer_id', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id INTEGER' },
            
            // Date fields
            { name: 'order_date', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_date TIMESTAMPTZ DEFAULT NOW()' },
            { name: 'required_date', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS required_date TIMESTAMPTZ' },
            { name: 'shipped_date', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipped_date TIMESTAMPTZ' },
            { name: 'delivered_date', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivered_date TIMESTAMPTZ' },
            
            // Financial
            { name: 'discount_amount', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(12,2) DEFAULT 0' },
            { name: 'currency', sql: "ALTER TABLE orders ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'USD'" },
            
            // Order details
            { name: 'order_type', sql: "ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_type VARCHAR(30) DEFAULT 'standard'" },
            { name: 'shipping_address', sql: "ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address JSONB DEFAULT '{}'::jsonb" },
            { name: 'shipping_method', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_method VARCHAR(50)' },
            
            // AI fields
            { name: 'ai_risk_score', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS ai_risk_score DECIMAL(3,2)' },
            { name: 'ai_fraud_probability', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS ai_fraud_probability DECIMAL(3,2)' },
            { name: 'ai_recommended_action', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS ai_recommended_action VARCHAR(50)' },
            { name: 'ai_confidence', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS ai_confidence DECIMAL(3,2)' },
            { name: 'demand_forecast_id', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS demand_forecast_id UUID' },
            { name: 'fraud_flags', sql: "ALTER TABLE orders ADD COLUMN IF NOT EXISTS fraud_flags JSONB DEFAULT '[]'::jsonb" },
            { name: 'manual_review_required', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS manual_review_required BOOLEAN DEFAULT false' },
            { name: 'reviewed_by', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS reviewed_by UUID' },
            { name: 'reviewed_at', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ' },
            
            // Source tracking
            { name: 'source', sql: "ALTER TABLE orders ADD COLUMN IF NOT EXISTS source VARCHAR(30) DEFAULT 'web'" },
            { name: 'source_reference', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS source_reference VARCHAR(100)' },
            
            // Notes
            { name: 'customer_notes', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_notes TEXT' },
            { name: 'internal_notes', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS internal_notes TEXT' },
            
            // Audit
            { name: 'ip_address', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45)' },
            { name: 'user_agent', sql: 'ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_agent TEXT' },
        ];

        let added = 0;
        for (const col of columns) {
            try {
                await sequelize.query(col.sql);
                console.log(`  ✓ ${col.name}`);
                added++;
            } catch (e) {
                if (e.message.includes('already exists')) {
                    console.log(`  - Already exists: ${col.name}`);
                } else {
                    console.error(`  ✗ Error adding ${col.name}: ${e.message}`);
                }
            }
        }

        // Backfill customer_id from existing customer_name where possible
        try {
            await sequelize.query(`
                UPDATE orders o 
                SET customer_id = c.customer_id 
                FROM customers c 
                WHERE o.customer_name = c.name 
                AND o.customer_id IS NULL
            `);
            console.log('\n  ✓ Backfilled customer_id from customer_name');
        } catch (e) {
            console.log('\n  - Could not backfill customer_id:', e.message);
        }

        // Backfill order_date from created_at
        try {
            await sequelize.query(`UPDATE orders SET order_date = created_at WHERE order_date IS NULL`);
            console.log('  ✓ Backfilled order_date from created_at');
        } catch (e) {
            console.log('  - Could not backfill order_date:', e.message);
        }

        // Backfill shipped_date from shipped_at
        try {
            await sequelize.query(`UPDATE orders SET shipped_date = shipped_at WHERE shipped_date IS NULL AND shipped_at IS NOT NULL`);
            console.log('  ✓ Backfilled shipped_date from shipped_at');
        } catch (e) {
            console.log('  - Could not backfill shipped_date:', e.message);
        }

        // Backfill delivered_date from delivered_at
        try {
            await sequelize.query(`UPDATE orders SET delivered_date = delivered_at WHERE delivered_date IS NULL AND delivered_at IS NOT NULL`);
            console.log('  ✓ Backfilled delivered_date from delivered_at');
        } catch (e) {
            console.log('  - Could not backfill delivered_date:', e.message);
        }

        // Backfill shipping_address from delivery_address
        try {
            await sequelize.query(`
                UPDATE orders SET shipping_address = jsonb_build_object('address', delivery_address) 
                WHERE shipping_address = '{}'::jsonb AND delivery_address IS NOT NULL
            `);
            console.log('  ✓ Backfilled shipping_address from delivery_address');
        } catch (e) {
            console.log('  - Could not backfill shipping_address:', e.message);
        }

        console.log(`\nMigration complete! Added ${added} columns.`);

        // Verify 
        const [dbCols] = await sequelize.query(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'orders' ORDER BY ordinal_position"
        );
        console.log(`Total columns now: ${dbCols.length}`);

    } catch (error) {
        console.error('Migration error:', error.message);
    } finally {
        await sequelize.close();
    }
}

migrate();
