const { models, sequelize } = require('./src/config/database');
const InventoryService = require('./src/services/inventoryService');

async function verifyUnifiedInventory() {
    console.log('--- Verification: Unified Multi-Table Inventory ---');
    
    try {
        await sequelize.authenticate();
        console.log('✅ Database connected.');

        // Test 1: Modern Asset (20mm Aggregate - MK004)
        console.log('\n[1] Testing Modern Asset (InventoryAsset)...');
        const asset = await InventoryService.findProductByIdentifier('MK004');
        if (asset && asset.constructor.name === 'InventoryAsset') {
            console.log(`✅ Found: ${asset.asset_name} (SKU: ${asset.sku})`);
            console.log(`✅ Model: ${asset.constructor.name}`);
            console.log(`✅ Available: ${asset.quantity}`);
        } else {
            console.log('❌ Failed to find modern asset.');
        }

        // Test 2: Legacy Asset (OPC Cement - OPC_CM)
        console.log('\n[2] Testing Legacy Asset (Inventory)...');
        const legacy = await InventoryService.findProductByIdentifier('OPC_CM');
        if (legacy && legacy.constructor.name === 'Inventory') {
            console.log(`✅ Found: ${legacy.product_name} (SKU: ${legacy.sku})`);
            console.log(`✅ Model: ${legacy.constructor.name}`);
            console.log(`✅ Available: ${legacy.quantity}`);
        } else {
            console.log('❌ Failed to find legacy asset.');
        }

        // Test 3: Validation Strategy
        console.log('\n[3] Testing Validation Strategy (Mock Order)...');
        const mockItems = [
            { product_id: 'OPC_CM', quantity: '10 UNITS', product_name: 'OPC Cement' },
            { product_id: 'MK004', quantity: 5, product_name: '20mm Aggregate' }
        ];
        const validation = await InventoryService.validateOrderStock(mockItems);
        if (validation.valid) {
            console.log('✅ Validation logic PASSED for both models.');
        } else {
            console.log('❌ Validation FAILED:', JSON.stringify(validation.outOfStock, null, 2));
        }

    } catch (error) {
        console.error('❌ Verification CRASHED:', error);
    } finally {
        await sequelize.close();
    }
}

verifyUnifiedInventory();
