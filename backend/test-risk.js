const { Client } = require('pg');
const client = new Client({ connectionString: 'postgres://postgres:postgres@localhost:5432/logistics_platform' });

(async () => {
    try {
        await client.connect();
        const assets = await client.query('SELECT sku, quantity, critical_threshold FROM inventory_assets WHERE quantity <= critical_threshold');
        console.log('Low Stock Assets count:', assets.rows.length);
        console.log(assets.rows);

        const risks = await client.query("SELECT * FROM risks WHERE risk_type = 'Inventory Risk'");
        console.log('Risks Table count:', risks.rows.length);
        console.log(risks.rows);
    } catch (e) {
        console.error(e);
    } finally {
         process.exit(0);
    }
})();
