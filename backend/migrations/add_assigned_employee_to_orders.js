/**
 * Migration: Add assigned_employee_id to orders table
 * Run: node migrations/add_assigned_employee_to_orders.js
 */
const { sequelize } = require('../src/config/database');

async function migrate() {
    console.log('🚀 Starting Database Migration: Add assigned_employee_id to orders...\n');

    try {
        // 1. Add column to orders table
        // We use TEXT to match Employee.employee_id
        await sequelize.query(`
            ALTER TABLE orders 
            ADD COLUMN IF NOT EXISTS assigned_employee_id TEXT 
            REFERENCES employees(employee_id) ON DELETE SET NULL
        `);
        console.log('  ✅ Column assigned_employee_id added to orders table');

        // 2. Create index for faster lookups
        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS idx_orders_assigned_employee ON orders(assigned_employee_id)
        `);
        console.log('  ✅ Index created on assigned_employee_id');

        console.log('\n✨ Migration complete!\n');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrate().then(() => process.exit(0));
