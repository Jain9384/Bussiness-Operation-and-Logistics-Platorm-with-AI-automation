const { sequelize, models } = require('./src/config/database');
sequelize.options.logging = false;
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
        require('fs').writeFileSync('out_err_clean.txt', `MESSAGE: ${e.message}\nSQL: ${e.sql}\n`);
    }
    process.exit(0);
})();
