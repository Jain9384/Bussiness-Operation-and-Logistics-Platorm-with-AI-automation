const { sequelize, models } = require('./src/config/database');
const Order = models.Order;
(async () => {
    try {
        await Order.findByPk("2", {
            include: [
                { model: models.Employee, as: 'assigned_employee', attributes: ['first_name', 'last_name', 'status', 'employee_id'] }
            ]
        });
        console.log('SUCCESS');
    } catch (e) {
        console.log('ERROR:', e.message);
        console.log('SQL:', e.sql);
    }
    process.exit(0);
})();
