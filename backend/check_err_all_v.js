const { sequelize, models } = require('./src/config/database');
const Order = models.Order;
(async () => {
    try {
        await Order.findByPk("2", {
            include: [
                {
                    model: models.OrderItem,
                    as: 'items',
                    include: [{ model: models.InventoryAsset, as: 'asset' }]
                },
                { model: models.OrderPipeline, as: 'pipeline_history' },
                { model: models.Customer, as: 'customer' },
                {
                    model: models.Employee,
                    as: 'assigned_employee',
                    attributes: ['first_name', 'last_name', 'status', 'employee_id']
                }
            ]
        });
        console.log('SUCCESS');
    } catch (e) {
        console.log('ERROR MESSAGE:', e.message);
        console.log('SQL:', e.sql);
        console.log('PARAMETERS:', e.parameters);
        console.log('STACK:', e.stack);
    }
    process.exit(0);
})();
