const { models } = require('./src/config/database');
const { Inventory, InventoryAsset } = models;
const { sequelize } = require('./src/config/database');

async function verify() {
    try {
        console.log('--- Verification: Model Attribute Loading ---');
        
        // 1. Check InventoryAsset
        console.log('\n[1] Checking InventoryAsset (Order Module)...');
        const asset = await InventoryAsset.findOne();
        if (asset) {
            console.log(`✅ Asset Name: ${asset.asset_name}`);
            console.log(`✅ Asset SKU: ${asset.sku}`);
            console.log(`✅ Asset Quantity (Virtual): ${asset.quantity}`);
            console.log(`✅ Asset Current Stock: ${asset.current_stock}`);
        } else {
            console.log('⚠️ No InventoryAsset found in DB.');
        }

        // 2. Check Inventory
        console.log('\n[2] Checking Inventory (Cart/Risk Module)...');
        const inv = await Inventory.findOne();
        if (inv) {
            console.log(`✅ Inv Name: ${inv.product_name}`);
            console.log(`✅ Inv SKU: ${inv.sku}`);
            console.log(`✅ Inv Quantity (Virtual): ${inv.quantity}`);
            console.log(`✅ Inv Current Stock: ${inv.current_stock}`);
            
            if (inv.quantity === undefined || isNaN(Number(inv.quantity))) {
                console.log('❌ ERROR: Inventory.quantity is UNDEFINED or NaN!');
            } else {
                console.log('✅ Inventory.quantity is correctly LOADED.');
            }
        } else {
            console.log('⚠️ No Inventory found in DB.');
        }

    } catch (error) {
        console.error('Verification Error:', error);
    } finally {
        await sequelize.close();
    }
}

verify();
