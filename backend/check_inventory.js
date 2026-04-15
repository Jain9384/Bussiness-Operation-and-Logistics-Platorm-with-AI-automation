const { InventoryAsset } = require('./src/models');
const database = require('./src/config/database');

async function checkInventory() {
    try {
        await database.initialize({ alter: false });
        const assets = await InventoryAsset.findAll({ raw: true });
        console.log('TOTAL ASSETS:', assets.length);
        if (assets.length > 0) {
            console.log('SAMPLE:', JSON.stringify(assets.slice(0, 5), null, 2));
            const lowStock = assets.filter(a => a.current_stock <= a.critical_threshold);
            console.log('LOW STOCK COUNT:', lowStock.length);
            if (lowStock.length > 0) {
                console.log('LOW STOCK ITEMS:', JSON.stringify(lowStock.slice(0, 5), null, 2));
            }
        }
    } catch (err) {
        console.error('ERROR:', err.message);
    } finally {
        process.exit();
    }
}

checkInventory();
