const { Inventory } = require('./backend/src/models');
const { sequelize } = require('./backend/src/config/database');

async function testUpdate() {
    try {
        const item = await Inventory.findByPk(2); // Use ID 2 again
        if (!item) {
            console.log('Item 2 not found');
            process.exit(1);
        }

        console.log('Testing update with unknown field "unit"...');
        await item.update({
            available_quantity: 10,
            unit: 'kg' // This field does NOT exist in the DB
        });

        console.log('Update successful (surprisingly?)');
        process.exit(0);
    } catch (error) {
        console.error('UPDATE ERROR captured:');
        console.error(error);
        if (error.sql) console.error('SQL:', error.sql);
        process.exit(1);
    }
}

testUpdate();
