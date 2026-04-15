require('dotenv').config();
const { Customer, Inventory, Order, Risk } = require('./src/config/database');

async function verify() {
    try {
        console.log('--- Verification Started ---');
        
        const customer = await Customer.findOne();
        if (!customer) {
            console.error('No customer found in database.');
            process.exit(1);
        }
        console.log(`Using Customer: ${customer.first_name} ${customer.last_name} (${customer.customer_id})`);

        const item = await Inventory.findOne();
        if (!item) {
            console.error('No inventory item found.');
            process.exit(1);
        }
        console.log(`Using Item: ${item.product_name} (${item.inventory_id})`);

        const order = await Order.findOne();
        if (!order) {
            console.error('No order found in database.');
            process.exit(1);
        }
        console.log(`Using Order: ${order.order_number} (${order.order_id})`);

        const riskCountBefore = await Risk.count();
        console.log(`Risks in DB before: ${riskCountBefore}`);

        // Mock an order object for the service (which expects shipping_address etc)
        const mockOrder = {
            order_id: order.order_id,
            order_number: order.order_number,
            shipping_address: order.shipping_address || {
                street: '123 Tech Park',
                city: 'Bangalore',
                state: 'Karnataka',
                zip: '560001'
            }
        };

        const mockItems = [{
            inventory_item_id: item.inventory_id,
            product_name: item.product_name,
            quantity: 10
        }];

        const riskDetectionService = require('./src/services/riskDetectionService');
        
        console.log('Testing analyzeOrderRisk...');
        const orderRisk = await riskDetectionService.analyzeOrderRisk(mockOrder, mockItems);
        if (orderRisk) {
            console.log('Order Risk Created:', orderRisk.risk_level, orderRisk.risk_score);
        } else {
            console.log('Order Risk Creation Failed (Check Google/OpenAI keys or Service logic)');
        }

        console.log('Testing checkInventoryRisk (Simulating low stock)...');
        // Temporarily modify item to be low stock locally
        const lowStockItem = { 
            inventory_id: item.inventory_id,
            product_name: item.product_name,
            available_quantity: 5,
            reorder_level: 20 
        };
        const invRisk = await riskDetectionService.checkInventoryRisk(lowStockItem);
        if (invRisk) {
            console.log('Inventory Risk Created:', invRisk.risk_level, invRisk.risk_score);
        }

        const riskCountAfter = await Risk.count();
        console.log(`Risks in DB after: ${riskCountAfter}`);

        console.log('--- Verification Finished ---');
        process.exit(0);
    } catch (err) {
        console.error('Verification Error:', err);
        process.exit(1);
    }
}

verify();
