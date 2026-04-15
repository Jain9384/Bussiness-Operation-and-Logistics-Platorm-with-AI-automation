require('dotenv').config({ path: './backend/.env' });
const pool = require('./backend/src/config/dbPool');

async function checkCols() {
    try {
        const tables = ['inventory', 'inventory_assets', 'inventories'];
        for (const table of tables) {
            const res = await pool.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = '${table}'
            `);
            console.log(`--- ${table} ---`);
            console.table(res.rows);
            
            const data = await pool.query(`SELECT * FROM ${table} LIMIT 5`);
            console.log(`--- ${table} data ---`);
            console.table(data.rows);
        }
    } catch (error) {
        console.error('Error checking columns:', error.message);
    } finally {
        await pool.end();
    }
}

checkCols();
