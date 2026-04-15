const { sequelize } = require('./src/config/database');
const Inventory = require('./src/models/Inventory');
const fs = require('fs');

async function testInventoryFetch() {
    let output = '';
    try {
        await sequelize.authenticate();
        output += 'Database connected.\n';
        const inventory = await Inventory.findAll({
            order: [['created_at', 'DESC']]
        });
        output += `Success! Fetched ${inventory.length} items.\n`;
    } catch (error) {
        output += 'Error fetching inventory:\n';
        output += error.message + '\n';
        if (error.sql) {
            output += 'SQL query:\n' + error.sql + '\n';
        }
    } finally {
        await sequelize.close();
        fs.writeFileSync('error-log.txt', output);
    }
}

testInventoryFetch();
