require('dotenv').config({ path: './backend/.env' });
const pool = require('./backend/src/config/dbPool');

async function checkTables() {
    try {
        const materialMaster = await pool.query('SELECT * FROM material_usage_master');
        console.log('--- material_usage_master ---');
        console.table(materialMaster.rows);

        const inventory = await pool.query('SELECT * FROM inventory LIMIT 10');
        console.log('--- inventory (first 10) ---');
        console.table(inventory.rows);

        const projects = await pool.query('SELECT * FROM projects');
        console.log('--- projects ---');
        console.table(projects.rows);
    } catch (error) {
        console.error('Error checking tables:', error.message);
    } finally {
        await pool.end();
    }
}

checkTables();
