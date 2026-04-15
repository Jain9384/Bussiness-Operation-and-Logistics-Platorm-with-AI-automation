require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'logistics_platform',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        dialect: 'postgres',
        logging: false
    }
);

async function test() {
    try {
        await sequelize.authenticate();
        console.log('SUCCESS: Connection has been established successfully.');
    } catch (error) {
        console.error('FAILURE: Unable to connect to the database:', error.message);
    } finally {
        await sequelize.close();
    }
}

test();
