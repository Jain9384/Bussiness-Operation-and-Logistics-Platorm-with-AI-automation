
const { Client } = require('pg');
require('dotenv').config({ path: '../.env' });

const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'logistics_platform',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

async function runMigration() {
    try {
        await client.connect();
        console.log('Connected to database');

        // Check if column exists
        const res = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='orders' AND column_name='inventory_id';
        `);

        if (res.rows.length === 0) {
            console.log('Adding inventory_id column to orders table...');
            await client.query(`
                ALTER TABLE orders 
                ADD COLUMN inventory_id INTEGER REFERENCES inventory(inventory_id);
            `);
            console.log('Column inventory_id added successfully.');
        } else {
            console.log('Column inventory_id already exists.');
        }

    } catch (err) {
        console.error('Error executing migration:', err);
    } finally {
        await client.end();
    }
}

runMigration();
