const { Order, Inventory, OrderItem, Customer, sequelize } = require('./backend/src/models');
const { Op } = require('sequelize');

async function seedRobustHistory() {
    try {
        console.log('🌱 Starting robust seed...');
        const inventory = await Inventory.findAll();
        const customers = await Customer.findAll();
        
        if (inventory.length === 0 || customers.length === 0) {
            console.log('❌ No inventory or customers found to seed.');
            process.exit(1);
        }

        const today = new Date();
        const ordersCreated = [];

        // Generate 50 orders over the last 30 days
        for (let i = 0; i < 50; i++) {
            const orderDate = new Date(today);
            orderDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
            
            const customer = customers[Math.floor(Math.random() * customers.length)];
            
            const order = await Order.create({
                order_number: `SEED-${Date.now()}-${i}`,
                customer_id: customer.customer_id,
                order_date: orderDate,
                status: 'delivered',
                total_amount: 0,
                shipping_address: { city: 'Mumbai', country: 'India' }
            });

            // Add 1-3 items per order
            let orderTotal = 0;
            const numItems = Math.floor(Math.random() * 3) + 1;
            for (let j = 0; j < numItems; j++) {
                const item = inventory[Math.floor(Math.random() * inventory.length)];
                const qty = Math.floor(Math.random() * 5) + 1;
                const price = parseFloat(item.price || 100);
                
                await OrderItem.create({
                    order_id: order.order_id,
                    inventory_item_id: item.inventory_id,
                    sku: item.sku,
                    product_name: item.product_name,
                    quantity: qty,
                    unit_price: price,
                    total_price: price * qty,
                    created_at: orderDate // Match order date
                });
                orderTotal += price * qty;
            }
            await order.update({ total_amount: orderTotal });
            ordersCreated.push(order.order_id);
        }

        console.log(`✅ Seeded ${ordersCreated.length} orders with multiple items.`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Robust seeding failed:', err);
        process.exit(1);
    }
}

seedRobustHistory();
