const { Order, Inventory, OrderItem, sequelize } = require('./backend/src/models');

async function seedOrderItems() {
    try {
        console.log('🌱 Starting seed...');
        const orders = await Order.findAll();
        const inventory = await Inventory.findAll();
        
        if (orders.length === 0 || inventory.length === 0) {
            console.log('❌ No orders or inventory found to seed.');
            process.exit(1);
        }

        for (const order of orders) {
            // Check if items already exist
            const existing = await OrderItem.count({ where: { order_id: order.order_id } });
            if (existing > 0) continue;

            const item = inventory[Math.floor(Math.random() * inventory.length)];
            await OrderItem.create({
                order_id: order.order_id,
                inventory_item_id: item.inventory_id,
                sku: item.sku || 'SKU-001',
                product_name: item.product_name || 'Generic Product',
                quantity: Math.floor(Math.random() * 10) + 1,
                unit_price: item.price || 100.00,
                total_price: (item.price || 100.00) * 5
            });
        }
        console.log('✅ OrderItems seeded successfully.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
}

seedOrderItems();
