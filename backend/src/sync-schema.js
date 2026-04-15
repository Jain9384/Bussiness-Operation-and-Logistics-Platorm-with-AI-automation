const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false
});

const syncSchema = async () => {
    try {
        const sqlPath = path.join(__dirname, '..', 'consolidate_schema.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        console.log('Executing consolidated schema...');
        await sequelize.query(sql);
        console.log('Schema synchronized successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Schema synchronization failed:', err.message);
        process.exit(1);
    }
};

syncSchema();
