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
    const res = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'inventory_assets'");
    console.log('Columns in inventory_assets:', res.rows.map(r => r.column_name).join(', '));
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await client.end();
  }
}

run();
