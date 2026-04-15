/**
 * Migration: Add first_name and last_name to employees table
 * Run: node migrations/fix_employee_names.js
 */
const { sequelize } = require('../src/config/database');

async function migrate() {
    console.log('🚀 Starting Database Migration: Fixing Employee name structure...\n');

    try {
        // 1. Add columns
        await sequelize.query(`ALTER TABLE employees ADD COLUMN IF NOT EXISTS first_name TEXT`);
        await sequelize.query(`ALTER TABLE employees ADD COLUMN IF NOT EXISTS last_name TEXT`);
        console.log('  ✅ Columns first_name and last_name added');

        // 2. Migrate existing names
        // Split "First Last" into first_name and last_name
        await sequelize.query(`
            UPDATE employees 
            SET 
                first_name = split_part(name, ' ', 1),
                last_name = CASE 
                    WHEN position(' ' in name) > 0 THEN substring(name from position(' ' in name) + 1)
                    ELSE ''
                END
            WHERE first_name IS NULL OR first_name = ''
        `);
        console.log('  ✅ Existing names migrated to new columns');

        console.log('\n✨ Migration complete!\n');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrate().then(() => process.exit(0));
