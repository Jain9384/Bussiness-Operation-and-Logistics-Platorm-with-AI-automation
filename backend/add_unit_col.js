const { Client } = require('pg');
const run = async () => {
    const client = new Client({
        user: 'postgres',
        host: 'localhost',
        database: 'logistics_platform',
        password: 'postgres',
        port: 5432
    });
    try {
        await client.connect();
        await client.query("ALTER TABLE inventory_assets ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'Units'");
        console.log('Column unit added successfully.');
    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
};
run();
