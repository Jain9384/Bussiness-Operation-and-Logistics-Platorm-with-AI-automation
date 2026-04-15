/**
 * Direct DB fix: ensure salary column exists and is the right type.
 * Safe to run multiple times (idempotent).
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

    // Check if salary column exists
    const check = await client.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_name = 'employees' AND column_name = 'salary'
    `);

    if (check.rows.length === 0) {
        console.log('Adding salary column...');
        await client.query(`ALTER TABLE employees ADD COLUMN salary NUMERIC(12,2)`);
        console.log('✅ salary column added successfully');
    } else {
        console.log('✅ salary column already exists');
    }

    // Show current column type
    const info = await client.query(`
        SELECT column_name, data_type, numeric_precision, numeric_scale, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'employees' AND column_name = 'salary'
    `);
    console.log('Column info:', info.rows[0]);

    // Show sample data
    const rows = await client.query(
        `SELECT employee_id, first_name, last_name, salary FROM employees LIMIT 5`
    );
    console.log('\nSample rows:');
    rows.rows.forEach(r =>
        console.log(`  [${r.employee_id}] ${r.first_name} ${r.last_name} → salary: ${r.salary}`)
    );

    await client.end();
    console.log('\nDone.');
}

run().catch(e => {
    console.error('Error:', e.message);
    process.exit(1);
});
