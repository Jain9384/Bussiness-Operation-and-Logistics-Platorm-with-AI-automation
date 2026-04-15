/**
 * Populate test data for revenue analytics
 */

const { Inventory, Order, sequelize } = require('../src/models');

async function populateTestData() {
    const t = await sequelize.transaction();

    try {
        console.log('\n=== Populating Test Data for Revenue Analytics ===\n');

        // 1. Update inventory with prices
        console.log('1. Adding prices to inventory...');
        const inventoryItems = await Inventory.findAll({ transaction: t });

        for (const item of inventoryItems) {
            const price = (Math.random() * 50 + 10).toFixed(2); // $10-$60
            const cost = (price * 0.6).toFixed(2); // 60% of price

            await item.update({
                price: parseFloat(price),
                cost: parseFloat(cost),
                category: item.category || 'general'
            }, { transaction: t });
        }
        console.log(`   ✅ Updated ${inventoryItems.length} items with prices`);

        // 2. Create test orders with revenue
        console.log('\n2. Creating test orders...');
        const Customer = sequelize.models.Customer;
        let customer = await Customer.findOne({ transaction: t });
        if (!customer) {
            customer = await Customer.create({
                customer_code: 'CUST-001',
                first_name: 'Test',
                last_name: 'Customer',
                email: 'test.customer@example.com',
                billing_address: { city: 'Test City' }
            }, { transaction: t });
        }
        const customerId = customer.customer_id;

        const testOrders = [];

        for (let i = 0; i < 10; i++) {
            const randomItem = inventoryItems[Math.floor(Math.random() * inventoryItems.length)];
            const quantity = Math.floor(Math.random() * 5) + 1;
            const revenue = quantity * randomItem.price;
            const totalCost = quantity * randomItem.cost;
            const profitMargin = ((revenue - totalCost) / revenue) * 100;

            // Create orders spread over last 7 days
            const createdDate = new Date();
            createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 7));

            const order = await Order.create({
                order_number: `TEST-${Date.now()}-${i}`,
                customer_id: customerId,
                customer_name: `Test Customer ${i + 1}`,
                shipping_address: { address: 'Test Delivery Address' },
                priority: 'normal',
                status: 'delivered',
                total_amount: parseFloat(revenue.toFixed(2)),
                unit_price_snapshot: randomItem.price,
                unit_cost_snapshot: randomItem.cost,
                revenue_amount: parseFloat(revenue.toFixed(2)),
                profit_margin: parseFloat(profitMargin.toFixed(2)),
                created_at: createdDate
            }, { transaction: t });

            testOrders.push(order);
        }
        console.log(`   ✅ Created ${testOrders.length} test orders`);

        // 3. Create one anomaly (high revenue order)
        console.log('\n3. Creating anomaly order (high revenue)...');
        const highValueItem = inventoryItems[0];
        const highQuantity = 50; // Large quantity
        const highRevenue = highQuantity * highValueItem.price;
        const highCost = highQuantity * highValueItem.cost;
        const highMargin = ((highRevenue - highCost) / highRevenue) * 100;

        await Order.create({
            order_number: `ANOMALY-${Date.now()}`,
            customer_id: customerId,
            customer_name: 'Bulk Customer',
            shipping_address: { address: 'Bulk Delivery' },
            priority: 'high',
            status: 'delivered',
            total_amount: parseFloat(highRevenue.toFixed(2)),
            unit_price_snapshot: highValueItem.price,
            unit_cost_snapshot: highValueItem.cost,
            revenue_amount: parseFloat(highRevenue.toFixed(2)),
            profit_margin: parseFloat(highMargin.toFixed(2))
        }, { transaction: t });
        console.log(`   ✅ Created anomaly order: $${highRevenue.toFixed(2)}`);

        await t.commit();

        // Summary
        console.log('\n=== Summary ===');
        const totalRevenue = testOrders.reduce((sum, o) => sum + parseFloat(o.revenue_amount), 0) + highRevenue;
        console.log(`Total Test Revenue: $${totalRevenue.toFixed(2)}`);
        console.log(`Total Orders: ${testOrders.length + 1}`);
        console.log(`\n✅ Test data populated successfully!\n`);

        process.exit(0);
    } catch (error) {
        await t.rollback();
        console.error('\n❌ Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

populateTestData();
