const { sequelize, models } = require('./src/config/database');
const OrderItem = models.OrderItem;
(async () => {
    try {
        await OrderItem.findAll({
            where: { order_id: 2 },
            include: [{ model: models.InventoryAsset, as: 'asset' }]
        });
        console.log('SUCCESS');
    } catch (e) {
        console.log('ERROR:', e.message);
        console.log('SQL:', e.sql);
    }
    process.exit(0);
})();
