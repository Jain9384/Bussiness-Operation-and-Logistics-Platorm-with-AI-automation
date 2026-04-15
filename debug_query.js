const pool = require('e:/logistics-platform/backend/src/config/dbPool');

async function test() {
    try {
        const sql = `
                SELECT 
                    id, TRIM(asset_name) as asset_name, sku, quantity, price,
                    critical_threshold, depot, unit
                FROM inventory_assets 
                WHERE TRIM(sku) = $1 
                   OR TRIM(asset_name) ILIKE $2 
                LIMIT 5
        `;
        const params = ['20mm', '%20mm%'];
        console.log('Executing SQL...');
        const result = await pool.query(sql, params);
        console.log('RAW RESULT ROWS:', JSON.stringify(result.rows, null, 2));
    } catch (e) {
        console.error('SQL EXECUTION ERROR:', e);
    } finally {
        await pool.end();
    }
}

test();
