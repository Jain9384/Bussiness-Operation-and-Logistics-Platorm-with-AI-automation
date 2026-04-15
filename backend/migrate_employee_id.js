const { sequelize } = require('./src/config/database');

async function addAssignedEmployeeId() {
    try {
        await sequelize.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS assigned_employee_id BIGINT;');
        console.log('Successfully added assigned_employee_id to orders table');
    } catch (error) {
        console.error('Error adding column:', error);
    }
}

addAssignedEmployeeId();
