const { sequelize } = require('../src/config/database');

async function updateSchema() {
    try {
        console.log('Synchronizing database schema...');
        // We use queryInterface to add columns if they don't exist
        const qi = sequelize.getQueryInterface();
        const tableInfo = await qi.describeTable('inventory');

        if (!tableInfo.gst) {
            console.log('Adding gst column...');
            await qi.addColumn('inventory', 'gst', {
                type: 'DECIMAL(10, 2)',
                allowNull: false,
                defaultValue: 0.00
            });
        }

        if (!tableInfo.final_price) {
            console.log('Adding final_price column...');
            await qi.addColumn('inventory', 'final_price', {
                type: 'DECIMAL(10, 2)',
                allowNull: false,
                defaultValue: 0.00
            });
        }

        // Also ensure price is NOT NULL as per new model definition and user request
        if (tableInfo.price && tableInfo.price.allowNull) {
            console.log('Updating price column to NOT NULL...');
            await qi.changeColumn('inventory', 'price', {
                type: 'DECIMAL(10, 2)',
                allowNull: false,
                defaultValue: 0.00
            });
        }

        console.log('Schema updated successfully.');
    } catch (error) {
        console.error('Error updating schema:', error.message);
    } finally {
        process.exit(0);
    }
}

updateSchema();
