const { Order, sequelize } = require('./src/config/database');

async function test() {
    try {
        await sequelize.authenticate();
        console.log('DB connected');

        // Fetch one recent order to check its properties
        const order = await Order.findOne({ order: [['created_at', 'DESC']] });
        if (order) {
            console.log('Recent order instance:', order.toJSON());
            console.log('order.order_id:', order.order_id);
            console.log('order.id:', order.id);
            console.log('dataValues:', Object.keys(order.dataValues));
        } else {
            console.log('No orders found');
        }

    } catch (e) {
        console.error(e);
    } finally {
        await sequelize.close();
    }
}

test();
