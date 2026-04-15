/**
 * Fix Stock Movements Table Schema
 * - Change reference_id from INTEGER to VARCHAR(255) to support UUID order IDs
 * - Add performed_by column
 * - Add notes column
 * - Update movement_type enum to uppercase
 */

require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function fixStockMovementsTable() {
    try {
        console.log('Starting stock_movements table fix...');

        // Check if table exists
        const [tables] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'stock_movements'
        `);

        if (tables.length === 0) {
            console.log('Creating stock_movements table...');
            await sequelize.query(`
                CREATE TABLE stock_movements (
                    movement_id SERIAL PRIMARY KEY,
                    inventory_id INTEGER NOT NULL REFERENCES inventory(inventory_id),
                    movement_type VARCHAR(10) NOT NULL CHECK (movement_type IN ('IN', 'OUT')),
                    quantity INTEGER NOT NULL,
                    reference_type VARCHAR(50),
                    reference_id VARCHAR(255),
                    performed_by INTEGER,
                    notes TEXT,
                    movement_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);
            console.log('✅ stock_movements table created successfully');
        } else {
            console.log('Updating existing stock_movements table...');

            // Drop the old enum type constraint if it exists
            await sequelize.query(`
                ALTER TABLE stock_movements 
                DROP CONSTRAINT IF EXISTS stock_movements_movement_type_check;
            `).catch(e => console.log('No constraint to drop'));

            // Alter reference_id column type
            await sequelize.query(`
                ALTER TABLE stock_movements 
                ALTER COLUMN reference_id TYPE VARCHAR(255);
            `).catch(e => console.log('reference_id already correct type or error:', e.message));

            // Add performed_by column if it doesn't exist
            await sequelize.query(`
                ALTER TABLE stock_movements 
                ADD COLUMN IF NOT EXISTS performed_by INTEGER;
            `).catch(e => console.log('performed_by column exists or error:', e.message));

            // Add notes column if it doesn't exist
            await sequelize.query(`
                ALTER TABLE stock_movements 
                ADD COLUMN IF NOT EXISTS notes TEXT;
            `).catch(e => console.log('notes column exists or error:', e.message));

            // Add new constraint for movement_type
            await sequelize.query(`
                ALTER TABLE stock_movements 
                ADD CONSTRAINT stock_movements_movement_type_check 
                CHECK (movement_type IN ('IN', 'OUT'));
            `).catch(e => console.log('Constraint already exists or error:', e.message));

            console.log('✅ stock_movements table updated successfully');
        }

        console.log('\n✅ Database schema fix completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error fixing stock_movements table:', error);
        process.exit(1);
    }
}

fixStockMovementsTable();
