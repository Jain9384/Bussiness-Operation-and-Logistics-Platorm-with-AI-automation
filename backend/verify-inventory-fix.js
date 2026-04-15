const { InventoryAsset } = require('./src/models');
const InventoryService = require('./src/services/inventoryService');
const { sequelize } = require('./src/config/database');

async function testFix() {
    try {
        console.log('--- Testing Inventory Validation Fix ---');
        
        // Find an existing asset
        const asset = await InventoryAsset.findOne();
        if (!asset) {
            console.log('No assets found to test with.');
            return;
        }

        console.log(`Testing with Asset: ${asset.asset_name} (ID: ${asset.id}, Stock: ${asset.current_stock})`);

        // Mock items with different ID keys
        const items = [
            { asset_id: asset.id, quantity: 5, product_name: asset.asset_name }
        ];

        const result = await InventoryService.validateOrderStock(items);
        console.log('Validation Result (asset_id):', result.valid ? '✅ SUCCESS' : '❌ FAILED');
        
        if (!result.valid) {
            console.log('Errors:', JSON.stringify(result.outOfStock, null, 2));
        }

        const items2 = [
            { product_id: asset.id, quantity: 5, product_name: asset.asset_name }
        ];
        const result2 = await InventoryService.validateOrderStock(items2);
        console.log('Validation Result (product_id):', result2.valid ? '✅ SUCCESS' : '❌ FAILED');

        const items3 = [
            { inventory_item_id: asset.id, quantity: 5, product_name: asset.asset_name }
        ];
        const result3 = await InventoryService.validateOrderStock(items3);
        console.log('Validation Result (inventory_item_id):', result3.valid ? '✅ SUCCESS' : '❌ FAILED');

    } catch (error) {
        console.error('Test failed:', error);
    } finally {
        await sequelize.close();
    }
}

testFix();
