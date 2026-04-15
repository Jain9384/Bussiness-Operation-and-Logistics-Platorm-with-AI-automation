/**
 * Quick diagnostic: Check if the salary column exists in employees table
 * and test a read/write round-trip.
 */
require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'logistics_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
});

async function run() {
    await client.connect();

    // 1. Check column existence
    const colCheck = await client.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'employees' AND column_name = 'salary'
    `);
    if (colCheck.rows.length === 0) {
        console.log('❌ salary column DOES NOT exist in employees table');
    } else {
        console.log('✅ salary column EXISTS:', colCheck.rows[0]);
    }

    // 2. Sample a few rows to see current salary values
    const rows = await client.query(`SELECT employee_id, first_name, last_name, salary FROM employees LIMIT 5`);
    console.log('\nSample employee rows:');
    rows.rows.forEach(r => console.log(` - ${r.first_name} ${r.last_name} | salary = ${r.salary}`));

    await client.end();
}

run().catch(e => { console.error('DB Error:', e.message); process.exit(1); });
