
const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'postgres',
        port: process.env.DB_PORT,
        logging: false
    }
);

async function checkTables() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const [results, metadata] = await sequelize.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log('Raw Results:', results);
        console.log('Metadata:', metadata);

        try {
            const [orders] = await sequelize.query("SELECT COUNT(*) FROM orders");
            console.log('Orders count:', orders);
        } catch (e) {
            console.log('Error querying orders:', e.message);
        }

        // Check columns of "orders" table if it exists
        if (results.some(r => r.table_name === 'orders')) {
            const [columns, meta] = await sequelize.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders'");
            console.log('Orders columns:', columns);
        }

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

checkTables();
