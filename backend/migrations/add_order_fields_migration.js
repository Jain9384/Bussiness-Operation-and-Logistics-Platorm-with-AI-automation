/**
 * Migration: Add missing order fields and foreign keys
 * Run: node migrations/add_order_fields_migration.js
 */
const { sequelize } = require('../src/config/database');

async function migrate() {
    console.log('🚀 Starting Database Migration: Synchronizing Order table with frontend requirements...\n');

    try {
        // 1. Add missing columns to orders table
        // We use JSONB for shipping_address to support flexible address objects
        const columns = [
            { name: 'shipping_address', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address JSONB` },
            { name: 'subtotal', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal NUMERIC DEFAULT 0` },
            { name: 'tax_amount', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS tax_amount NUMERIC DEFAULT 0` },
            { name: 'priority', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'normal'` },
            { name: 'customer_id', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id) ON DELETE SET NULL` },
            { name: 'assigned_employee_id', sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS assigned_employee_id TEXT REFERENCES employees(employee_id) ON DELETE SET NULL` }
        ];

        for (const col of columns) {
            try {
                await sequelize.query(col.sql);
                console.log(`  ✅ Column ${col.name} added/verified`);
            } catch (err) {
                console.warn(`  ⚠️  Column ${col.name} could not be added: ${err.message}`);
            }
        }

        // 2. Add indexes for faster joins
        const indexes = [
            `CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)`,
            `CREATE INDEX IF NOT EXISTS idx_orders_assigned_employee ON orders(assigned_employee_id)`
        ];

        for (const idx of indexes) {
            await sequelize.query(idx);
            console.log(`  ✅ Index created/verified`);
        }

        console.log('\n✨ Migration complete!\n');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrate().then(() => process.exit(0));
