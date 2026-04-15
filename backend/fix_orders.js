const { models, sequelize } = require('./src/config/database');

async function fixOrders() {
    try {
        const customer = await models.Customer.findOne();
        if (!customer) { console.log('No customer found!'); return; }

        const orders = await models.Order.findAll();
        for (let order of orders) {
            console.log('Fixing order:', order.order_id);
            // Link to customer
            order.customer_id = customer.id;
            // Add a proper shipping address
            order.shipping_address = {
                street: "404 Pipeline Ave",
                city: "Metropolis",
                state: "NY",
                zip: "10001",
                country: "GLOBAL"
            };
            
            // Generate some dummy items
            await models.OrderItem.bulkCreate([
                {
                    order_id: order.id,
                    product_id: "fake-product-1",
                    quantity: 10,
                    price: 250.00
                },
                {
                    order_id: order.id,
                    product_id: "fake-product-2",
                    quantity: 5,
                    price: 100.00
                }
            ], { ignoreDuplicates: true }); // Prevent crashing if they exist

            // Recalculate
            const items = await models.OrderItem.findAll({ where: { order_id: order.id } });
            
            let sub = 0;
            items.forEach(i => sub += (parseFloat(i.price) * i.quantity));
            const tax = sub * 0.05;
            
            order.subtotal = sub;
            order.tax_amount = tax;
            order.total_amount = sub + tax;
            await order.save();
            console.log('Fixed:', order.order_id, 'Total:', order.total_amount);
        }
    } catch(err) {
        console.error('Error fixing orders:', err);
    } finally {
        process.exit();
    }
}
fixOrders();
