const { models, sequelize } = require('./src/config/database');

async function fixOrderItems() {
    try {
        // Find a real asset
        const asset = await models.InventoryAsset.findOne();
        if (!asset) {
            console.log("No assets found in InventoryAsset!");
            return;
        }

        const items = await models.OrderItem.findAll();
        for (let item of items) {
            item.asset_id = asset.id;
            item.price = asset.unit_price || 150.00;
            if(!item.quantity || item.quantity <= 0) item.quantity = 1;
            await item.save();
            console.log(`Updated OrderItem ${item.id} with asset ${asset.name} at price ${item.price}`);
        }

        // Recalculate orders
        const orders = await models.Order.findAll();
        for(let order of orders) {
            const orderItems = await models.OrderItem.findAll({ where: { order_id: order.id } });
            let sub = 0;
            for(let i of orderItems) {
                sub += parseFloat(i.price) * parseInt(i.quantity);
            }
            order.subtotal = sub;
            order.tax_amount = sub * 0.18; // GST 18% as per UI
            order.total_amount = order.subtotal + order.tax_amount;
            await order.save();
            console.log(`Updated Order ${order.order_id} Subtotal: ${order.subtotal}`);
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
fixOrderItems();
