const { sequelize } = require('./src/config/database');

async function check() {
    try {
        const [results] = await sequelize.query(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'inventory' ORDER BY ordinal_position"
        );
        console.log('=== DB COLUMNS ===');
        results.forEach(r => console.log(' -', r.column_name));
        console.log('\nTotal:', results.length, 'columns');

        // Also try the actual query the controller runs
        console.log('\n=== Testing Inventory.findAll() ===');
        const Inventory = require('./src/models/Inventory');
        const items = await Inventory.findAll({ limit: 1 });
        console.log('findAll succeeded, count:', items.length);
        if (items.length > 0) {
            console.log('Sample keys:', Object.keys(items[0].dataValues).join(', '));
        }
    } catch (e) {
        console.error('ERROR:', e.message);
        if (e.original) console.error('SQL Error:', e.original.message);
    } finally {
        process.exit();
    }
}

check();
