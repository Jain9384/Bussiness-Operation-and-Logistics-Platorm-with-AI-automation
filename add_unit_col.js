const { Client } = require('pg');
const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'logistics_platform',
  password: 'postgres',
  port: 5432,
});

async function run() {
  try {
    await client.connect();
    await client.query("ALTER TABLE inventory_assets ADD COLUMN IF NOT EXISTS unit TEXT");
    console.log("Successfully added 'unit' column to inventory_assets");
  } catch (err) {
    console.error("Error adding column:", err.message);
  } finally {
    await client.end();
  }
}

run();
