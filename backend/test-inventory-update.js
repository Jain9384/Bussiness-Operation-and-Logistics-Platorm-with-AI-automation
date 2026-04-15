const { sequelize, models } = require('./src/config/database');
const { InventoryAsset } = models;

async function test() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');
        // fetch the first asset
        const asset = await InventoryAsset.findOne();
        if (!asset) {
            console.log("No assets found");
            return;
        }
        
        console.log(`Trying to update asset ${asset.id}`);
        const updates = {
            asset_name: asset.asset_name,
            depot: asset.depot || 'location',
            unit: 'Units',
            critical_threshold: '10',
            current_stock: 100,
            unit_price: 50
        };
        
        try {
            await asset.update(updates);
            console.log('Update successful');
        } catch (err) {
            console.error('Update throw error:', err);
        }
    } catch(err) {
        console.error('Overall Error:', err);
    } finally {
        await sequelize.close();
    }
}
test();
