require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function fixInventory() {
    try {
        console.log('Adding missing columns to inventory table...');

        // Add available_quantity
        await sequelize.query(`
            ALTER TABLE inventory 
            ADD COLUMN IF NOT EXISTS available_quantity INTEGER DEFAULT 0;
        `);

        // Add reserved_quantity
        await sequelize.query(`
            ALTER TABLE inventory 
            ADD COLUMN IF NOT EXISTS reserved_quantity INTEGER DEFAULT 0;
        `);

        // Initialize available_quantity from current_stock if it was 0
        await sequelize.query(`
            UPDATE inventory 
            SET available_quantity = current_stock 
            WHERE available_quantity = 0 AND current_stock > 0;
        `);

        console.log('Inventory schema fixed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error fixing inventory schema:', error);
        process.exit(1);
    }
}

fixInventory();
