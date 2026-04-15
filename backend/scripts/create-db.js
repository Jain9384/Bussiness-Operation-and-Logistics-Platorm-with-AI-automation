require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'postgres', // Connect to default DB
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

async function createDb() {
    try {
        await client.connect();
        console.log('Connected to postgres database.');

        // Check if DB exists
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = 'logistics_platform'`);
        if (res.rowCount === 0) {
            console.log('Creating database logistics_platform...');
            await client.query('CREATE DATABASE logistics_platform');
            console.log('Database created successfully.');
        } else {
            console.log('Database already exists.');
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        await client.end();
    }
}

createDb();
