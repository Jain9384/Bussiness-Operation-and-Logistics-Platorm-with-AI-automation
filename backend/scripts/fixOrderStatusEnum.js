/**
 * Fix Database Enum Issue
 * 
 * This script fixes the enum_orders_status enum to include all required values
 */

const { sequelize } = require('../src/config/database');

async function fixOrderStatusEnum() {
    try {
        console.log('Checking current enum values...');

        // Get current enum values
        const [currentEnums] = await sequelize.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = 'enum_orders_status'::regtype 
      ORDER BY enumsortorder;
    `);

        console.log('Current enum values:', currentEnums.map(e => e.enumlabel));

        // Required values based on Order model
        const requiredValues = ['pending', 'assigned', 'in_transit', 'delivered', 'cancelled', 'failed'];
        const currentValues = currentEnums.map(e => e.enumlabel);

        // Find missing values
        const missingValues = requiredValues.filter(v => !currentValues.includes(v));

        if (missingValues.length > 0) {
            console.log('Missing enum values:', missingValues);
            console.log('Adding missing values to enum...');

            // Add missing values
            for (const value of missingValues) {
                await sequelize.query(`
          ALTER TYPE enum_orders_status ADD VALUE IF NOT EXISTS '${value}';
        `);
                console.log(`Added '${value}' to enum_orders_status`);
            }

            console.log('✅ Enum fixed successfully!');
        } else {
            console.log('✅ All required enum values are present');
        }

        // Verify final state
        const [finalEnums] = await sequelize.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = 'enum_orders_status'::regtype 
      ORDER BY enumsortorder;
    `);

        console.log('Final enum values:', finalEnums.map(e => e.enumlabel));

    } catch (error) {
        console.error('Error fixing enum:', error);
        throw error;
    } finally {
        await sequelize.close();
    }
}

fixOrderStatusEnum()
    .then(() => {
        console.log('Script completed successfully');
        process.exit(0);
    })
    .catch(error => {
        console.error('Script failed:', error);
        process.exit(1);
    });
