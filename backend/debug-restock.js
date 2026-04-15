const { sequelize } = require('./src/config/database');
const inventoryController = require('./src/controllers/inventoryController');

async function testInventoryRestock() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const req = {
            params: { id: '2' }, // Drone Battery Pack X100
            body: {
                quantity: 5,
                unit_cost: 45.00,
                notes: 'Local script test restock',
                reference_id: 'SCRIPT-123'
            },
            ip: '127.0.0.1',
            user: { user_id: 1 } // mock user
        };

        const res = {
            status: function (code) {
                console.log(`Response status set to: ${code}`);
                return this;
            },
            json: function (data) {
                console.log('Response JSON:', JSON.stringify(data, null, 2));
                return this;
            }
        };

        await inventoryController.restockItem(req, res);

    } catch (error) {
        console.error('Error occurred:', error.message);
        console.error(error.stack);
    } finally {
        // Wait a bit fully async operations to finish before closing connection
        setTimeout(async () => {
            await sequelize.close();
            console.log('Done.');
        }, 3000);
    }
}

testInventoryRestock();
