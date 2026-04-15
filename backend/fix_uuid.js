const { sequelize } = require('./src/config/database');

async function fixTypes() {
    try {
        console.log('Dropping UUID mismatch columns from orders...');
        await sequelize.query('ALTER TABLE orders DROP COLUMN IF EXISTS created_by;');
        await sequelize.query('ALTER TABLE orders DROP COLUMN IF EXISTS updated_by;');
        await sequelize.query('ALTER TABLE orders DROP COLUMN IF EXISTS reviewed_by;');
        await sequelize.query('ALTER TABLE orders DROP COLUMN IF EXISTS demand_forecast_id;');
        console.log('Done mapping.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

fixTypes();
