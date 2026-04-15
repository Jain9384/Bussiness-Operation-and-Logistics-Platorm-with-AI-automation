const pool = require('./backend/src/config/dbPool');

async function migrate() {
    try {
        console.log('--- STARTING MIGRATION ---');

        // 1. Update inventory_assets
        console.log('UPDATING inventory_assets...');
        await pool.query(`
            ALTER TABLE inventory_assets 
            ADD COLUMN IF NOT EXISTS initial_payload INT,
            ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);

        // 2. Create inventory_movements
        console.log('CREATING inventory_movements...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS inventory_movements (
                id SERIAL PRIMARY KEY,
                sku TEXT,
                type TEXT, -- IN / OUT
                quantity INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Create inventory_risks
        console.log('CREATING inventory_risks...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS inventory_risks (
                id SERIAL PRIMARY KEY,
                asset_name TEXT,
                sku TEXT,
                current_stock INT,
                threshold INT,
                risk_level TEXT,
                status TEXT DEFAULT 'ACTIVE',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 4. Seed some sample movement data for analytics if empty
        const movementCount = (await pool.query('SELECT COUNT(*) FROM inventory_movements')).rows[0].count;
        if (parseInt(movementCount) === 0) {
            console.log('SEEDING inventory_movements samples...');
            await pool.query(`
                INSERT INTO inventory_movements (sku, type, quantity, created_at)
                VALUES 
                    ('AGG_001', 'IN', 100, NOW() - INTERVAL '5 months'),
                    ('AGG_001', 'OUT', 20, NOW() - INTERVAL '4 months'),
                    ('AGG_001', 'IN', 50, NOW() - INTERVAL '3 months'),
                    ('AGG_001', 'OUT', 30, NOW() - INTERVAL '2 months'),
                    ('AGG_001', 'OUT', 10, NOW() - INTERVAL '1 month');
            `);
        }

        console.log('--- MIGRATION COMPLETE ---');
    } catch (e) {
        console.error('--- MIGRATION FAILED ---', e);
    } finally {
        await pool.end();
    }
}

migrate();
