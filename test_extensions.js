const { Client } = require('pg');
require('dotenv').config({ path: './backend/.env' });

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function testExtensions() {
  try {
    await client.connect();
    console.log('Connected to database.');

    const extensions = ['vector', 'age'];
    for (const ext of extensions) {
      try {
        console.log(`Checking extension: ${ext}`);
        const res = await client.query(`SELECT * FROM pg_available_extensions WHERE name = $1`, [ext]);
        if (res.rows.length > 0) {
          console.log(`  ✓ ${ext} is available (Version: ${res.rows[0].default_version})`);
          // Try to create it if it doesn't exist
          try {
            await client.query(`CREATE EXTENSION IF NOT EXISTS ${ext}`);
            console.log(`  ✓ ${ext} extension exists/created.`);
          } catch (createErr) {
            console.error(`  ❌ Failed to create extension ${ext}: ${createErr.message}`);
          }
        } else {
          console.error(`  ❌ ${ext} is NOT available in this PostgreSQL installation.`);
        }
      } catch (err) {
        console.error(`  ❌ Error checking ${ext}: ${err.message}`);
      }
    }
    await client.end();
  } catch (err) {
    console.error('Connection failed:', err.message);
    process.exit(1);
  }
}

testExtensions();
