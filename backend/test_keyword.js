const db = require('./src/config/database');
const fs = require('fs');

async function testSearch() {
    try {
        const query = `
            SELECT 
                asset_name, 
                sku, 
                depot 
            FROM inventory_assets 
            WHERE to_tsvector('english', 
                COALESCE(asset_name, '') || ' ' || 
                COALESCE(sku, '') || ' ' || 
                COALESCE(depot, '')
            ) @@ plainto_tsquery('english', $1)
        `;
        const result = await db.query(query, ['cement']);
        fs.writeFileSync('results.json', JSON.stringify(result.rows, null, 2));
    } catch (e) {
        fs.writeFileSync('results.json', JSON.stringify({error: e.message}));
    }
    process.exit(0);
}

testSearch();
