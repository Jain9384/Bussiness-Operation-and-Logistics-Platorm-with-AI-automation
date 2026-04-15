require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'postgres',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

async function resetDb() {
    try {
        await client.connect();
        console.log('Connected to postgres database.');

        // Kill active connections
        console.log('Killing active connections...');
        await client.query(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = 'logistics_platform'
        AND pid <> pg_backend_pid();
    `);

        // Drop database if exists
        console.log('Dropping database logistics_platform...');
        await client.query('DROP DATABASE IF EXISTS logistics_platform');
        console.log('Database dropped.');

        // Create database
        console.log('Creating database logistics_platform...');
        await client.query('CREATE DATABASE logistics_platform');
        console.log('Database created successfully.');
    } catch (err) {
        console.error('Error resetting database:', err);
    } finally {
        await client.end();
    }
}

resetDb();
