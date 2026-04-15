const { sequelize } = require('./src/config/database');

async function fixTimestampDefaults() {
    try {
        console.log('Fixing timestamp defaults for employees table...');
        
        // Add DEFAULT CURRENT_TIMESTAMP to created_at and updated_at
        await sequelize.query(`
            ALTER TABLE employees 
            ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
            ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
        `);
        
        console.log('Successfully added DEFAULT CURRENT_TIMESTAMP to employees table.');
        
        // Also check if we need to do it for other tables like users, customers, orders
        const tables = ['users', 'customers', 'orders', 'order_status_history', 'inventory'];
        for (const table of tables) {
            try {
                await sequelize.query(`
                    ALTER TABLE ${table} 
                    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
                    ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
                `);
                console.log(`Successfully added DEFAULT CURRENT_TIMESTAMP to ${table} table.`);
            } catch (err) {
                // Ignore if columns don't exist
            }
        }
        
    } catch (error) {
        console.error('Error fixing timestamp defaults:', error);
    } finally {
        process.exit(0);
    }
}

fixTimestampDefaults();
