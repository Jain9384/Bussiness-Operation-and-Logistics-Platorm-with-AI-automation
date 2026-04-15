const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/logistics_platform'
});

async function refresh() {
  const client = await pool.connect();
  try {
    console.log('--- Dropping existing analytical tables ---');
    await client.query(`
      DROP TABLE IF EXISTS sales, login_events, geo_risks, logistics_delays, 
      bottlenecks, inventory, risk_alerts, activity_log, module_events CASCADE
    `);

    console.log('--- Re-applying schema from dashboard_setup.sql ---');
    const sqlPath = path.join(__dirname, '../database/dashboard_setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await client.query(sql);

    console.log('--- Re-seeding data from seed_dashboard_data.js context ---');
    // Instead of requiring the seed script which might have its own logic, 
    // I'll just call it if it's exportable, but it's usually a standalone script.
    // I'll just run it as a separate process next.
    
    console.log('Refresh sequence part 1 complete.');
  } catch (err) {
    console.error('Error during refresh:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

refresh();
