const { Client } = require('pg');
const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'logistics_platform',
  password: 'postgres',
  port: 5432,
});

async function check() {
  await client.connect();
  const tablesRes = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
  const tables = tablesRes.rows.map(r => r.table_name);
  console.log('Tables:', tables.join(', '));
  
  for (const table of ['products', 'inventories', 'orders', 'employees', 'risks']) {
    const colsRes = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_name = '${table}'`);
    console.log(`${table} columns:`, colsRes.rows.map(c => c.column_name).join(', '));
  }
  await client.end();
}
check();
