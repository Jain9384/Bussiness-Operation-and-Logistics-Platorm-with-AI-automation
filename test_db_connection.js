const { Client } = require('pg');
require('dotenv').config({ path: './backend/.env' });

async function checkDb() {
  const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'logistics_platform',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL successfully.');
    
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log('Tables in public schema:');
    res.rows.forEach(row => console.log(`- ${row.table_name}`));
    
    if (res.rows.length === 0) {
      console.log('No tables found. Database needs setup.');
    } else {
      console.log(`${res.rows.length} tables found.`);
    }
  } catch (err) {
    console.error('Database connection error:', err.message);
    if (err.message.includes('does not exist')) {
        console.log('Database logistics_platform does not exist. Creating it...');
        // Try connecting to 'postgres' to create the database
        const pgClient = new Client({
            user: process.env.DB_USER || 'postgres',
            host: process.env.DB_HOST || 'localhost',
            database: 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            port: process.env.DB_PORT || 5432,
        });
        try {
            await pgClient.connect();
            await pgClient.query('CREATE DATABASE logistics_platform');
            console.log('Database logistics_platform created successfully.');
            await pgClient.end();
            return checkDb(); // Retry
        } catch (createErr) {
            console.error('Failed to create database:', createErr.message);
        }
    }
  } finally {
    await client.end();
  }
}

checkDb();
