const { InventoryAsset, Inventory } = require('./src/models');
const InventoryService = require('./src/services/inventoryService');
const { sequelize } = require('./src/config/database');

async function verify() {
    try {
        console.log('--- Verification: Robust Quantity Parsing ---');
        
        // 1. Test parseQuantity Helper
        console.log('\n[1] Testing parseQuantity helper...');
        const testCases = [
            { input: "4 UNITS", expected: 4 },
            { input: "10.5 KG", expected: 10.5 },
            { input: " 12 ", expected: 12 },
            { input: 5, expected: 5 },
            { input: "No numbers", expected: 0 },
            { input: null, expected: 0 },
            { input: "Count: 42 (some extra)", expected: 42 }
        ];

        for (const tc of testCases) {
            const actual = InventoryService.parseQuantity(tc.input);
            if (actual === tc.expected) {
                console.log(`✅ Input: "${tc.input}" -> Parsed: ${actual}`);
            } else {
                console.log(`❌ Input: "${tc.input}" -> Expected: ${tc.expected}, Actual: ${actual}`);
            }
        }

        // 2. Mock Validation with string quantity
        console.log('\n[2] Testing validateOrderStock with string quantities...');
        const realProduct = await InventoryAsset.findOne();
        if (realProduct) {
            const items = [{ product_id: realProduct.sku, quantity: "1 UNITS" }];
            const result = await InventoryService.validateOrderStock(items);
            if (result.valid) {
                console.log('✅ Validation with "1 UNITS" string succeeded.');
            } else {
                console.log('❌ Validation with "1 UNITS" string failed!');
            }
        }

    } catch (error) {
        console.error('Verification Error:', error);
    } finally {
        await sequelize.close();
    }
}

verify();
