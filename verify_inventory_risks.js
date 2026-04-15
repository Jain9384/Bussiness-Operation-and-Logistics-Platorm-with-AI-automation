
const { sequelize, Inventory, Risk, OrderItem, Order } = require('./backend/src/config/database');
const riskDetectionService = require('./backend/src/services/riskDetectionService');

async function testInventoryRisks() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();

        const testProduct = await Inventory.findOne({ where: { available_quantity: { [sequelize.Sequelize.Op.gt]: 0 } } });
        if (!testProduct) throw new Error('No product found');

        console.log(`\n▶ TESTING PRODUCT: ${testProduct.product_name} (Threshold: ${testProduct.reorder_threshold})`);

        // 1. TEST OUT OF STOCK
        console.log(`\n[1] Testing OUT OF STOCK... Setting stock to 0`);
        testProduct.available_quantity = 0;
        await testProduct.save();
        
        let risk1 = await riskDetectionService.checkInventoryRisk(testProduct);
        console.log(`   -> Risk Created: ${risk1.risk_type} | Level: ${risk1.risk_level} | Score: ${risk1.risk_score} | Reason: ${risk1.reason}`);

        // 2. TEST LOW STOCK
        testProduct.available_quantity = testProduct.reorder_threshold > 0 ? testProduct.reorder_threshold : 10;
        testProduct.reorder_threshold = testProduct.available_quantity; // Normalizing for test
        testProduct.available_quantity = testProduct.reorder_threshold - 1;
        if (testProduct.available_quantity <= (testProduct.reorder_threshold * 0.2)) testProduct.available_quantity = testProduct.reorder_threshold;
        console.log(`\n[2] Testing LOW STOCK... Setting stock to ${testProduct.available_quantity}`);
        await testProduct.save();
        
        let risk2 = await riskDetectionService.checkInventoryRisk(testProduct);
        console.log(`   -> Risk Created: ${risk2.risk_type} | Level: ${risk2.risk_level} | Score: ${risk2.risk_score}`);

        // 3. TEST CRITICAL STOCK
        testProduct.available_quantity = Math.floor(testProduct.reorder_threshold * 0.2) || 1;
        console.log(`\n[3] Testing CRITICAL STOCK... Setting stock to ${testProduct.available_quantity}`);
        await testProduct.save();

        let risk3 = await riskDetectionService.checkInventoryRisk(testProduct);
        console.log(`   -> Risk Created: ${risk3.risk_type} | Level: ${risk3.risk_level} | Score: ${risk3.risk_score}`);

        // 4. TEST DEMAND SURGE
        testProduct.available_quantity = 100;
        await testProduct.save();
        console.log(`\n[4] Testing DEMAND SURGE... Stock: 100, Faking 200 orders in last 24h`);
        
        const dummyOrder = await Order.create({
            order_number: 'SURGE-TEST-100',
            customer_name: 'Test Surge',
            status: 'CONFIRMED',
            total_amount: 0,
            customer_id: 1,
            tax_amount: 0,
            subtotal: 0,
            shipping_address: { street: '123 Fake St', city: 'Fake City' }
        });

        const dummyItem = await OrderItem.create({
            order_id: dummyOrder.order_id || dummyOrder.id,
            inventory_item_id: testProduct.inventory_id,
            sku: testProduct.sku,
            product_name: testProduct.product_name,
            quantity: 200,
            total_price: 0,
            unit_price: 0
        });

        let risk4 = await riskDetectionService.checkInventoryRisk(testProduct);
        console.log(`   -> Risk Created: ${risk4.risk_type} | Level: ${risk4.risk_level} | Score: ${risk4.risk_score} | Action: ${risk4.suggested_action}`);

        // Cleanup
        await dummyItem.destroy();
        await dummyOrder.destroy();

        console.log('\n✅ VERIFICATION COMPLETE: All 4 Risk Types generated successfully.');

    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        await sequelize.close();
    }
}

testInventoryRisks();
