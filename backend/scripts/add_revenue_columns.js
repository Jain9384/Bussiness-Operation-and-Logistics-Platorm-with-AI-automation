/**
 * Add Revenue Analytics Columns
 * Safely adds new columns for revenue tracking
 */

const { sequelize } = require('../src/models');

async function addRevenueColumns() {
    try {
        console.log('\n=== Adding Revenue Analytics Columns ===\n');

        // Add columns to inventory table
        console.log('1. Adding columns to inventory table...');
        await sequelize.query(`
            ALTER TABLE inventory 
            ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'general',
            ADD COLUMN IF NOT EXISTS price DECIMAL(10,2) DEFAULT 0.00,
            ADD COLUMN IF NOT EXISTS cost DECIMAL(10,2) DEFAULT 0.00;
        `);
        console.log('   ✅ Inventory columns added');

        // Add columns to orders table
        console.log('\n2. Adding columns to orders table...');
        await sequelize.query(`
            ALTER TABLE orders 
            ADD COLUMN IF NOT EXISTS unit_price_snapshot DECIMAL(10,2),
            ADD COLUMN IF NOT EXISTS unit_cost_snapshot DECIMAL(10,2),
            ADD COLUMN IF NOT EXISTS revenue_amount DECIMAL(12,2) DEFAULT 0.00,
            ADD COLUMN IF NOT EXISTS profit_margin DECIMAL(5,2);
        `);
        console.log('   ✅ Orders columns added');

        // Create revenue_records table if not exists
        console.log('\n3. Creating revenue_records table...');
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS revenue_records (
                record_id SERIAL PRIMARY KEY,
                record_type VARCHAR(20) NOT NULL CHECK (record_type IN ('product', 'category', 'daily', 'weekly', 'monthly')),
                reference_id VARCHAR(100),
                revenue_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
                order_count INTEGER NOT NULL DEFAULT 0,
                period_start TIMESTAMP NOT NULL,
                period_end TIMESTAMP NOT NULL,
                variance_percent DECIMAL(6,2),
                is_anomaly BOOLEAN DEFAULT FALSE,
                forecast_amount DECIMAL(12,2),
                metadata JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(record_type, reference_id, period_start)
            );
        `);
        console.log('   ✅ Revenue records table created');

        // Create indexes
        console.log('\n4. Creating indexes...');
        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS idx_revenue_type_period ON revenue_records(record_type, period_start);
            CREATE INDEX IF NOT EXISTS idx_revenue_reference ON revenue_records(reference_id, record_type);
            CREATE INDEX IF NOT EXISTS idx_revenue_anomaly ON revenue_records(is_anomaly);
        `);
        console.log('   ✅ Indexes created');

        console.log('\n✅ All revenue analytics columns added successfully!\n');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

addRevenueColumns();
