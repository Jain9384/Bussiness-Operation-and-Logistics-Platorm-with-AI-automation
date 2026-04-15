const { sequelize } = require('./src/config/database');

async function migrate() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.\n');

        // Step 1: Convert status column from ENUM to VARCHAR
        console.log('Converting orders.status from ENUM to VARCHAR(30)...');
        await sequelize.query(`
            ALTER TABLE orders 
            ALTER COLUMN status TYPE VARCHAR(30) 
            USING status::text
        `);
        console.log('  ✓ orders.status converted to VARCHAR(30)');

        // Step 2: Drop the old enum type if no other columns use it
        try {
            await sequelize.query('DROP TYPE IF EXISTS enum_orders_status');
            console.log('  ✓ Dropped old enum_orders_status type');
        } catch (e) {
            console.log('  - Could not drop enum type:', e.message);
        }

        // Step 3: Set default value
        await sequelize.query("ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'created'");
        console.log('  ✓ Set default status to "created"');

        // Step 4: Normalize existing statuses to lowercase for consistency
        const [updated] = await sequelize.query(`
            UPDATE orders SET status = LOWER(status)
            WHERE status != LOWER(status)
        `);
        console.log(`  ✓ Normalized ${updated?.length || 0} statuses to lowercase`);

        // Verify
        const [statuses] = await sequelize.query("SELECT DISTINCT status, COUNT(*) as cnt FROM orders GROUP BY status ORDER BY status");
        console.log('\nCurrent order statuses:');
        statuses.forEach(s => console.log(`  ${s.status}: ${s.cnt}`));

        // Step 5: Check data type
        const [colInfo] = await sequelize.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'orders' AND column_name = 'status'
        `);
        console.log('\nColumn type now:', colInfo[0]?.data_type);

        console.log('\nMigration complete!');
    } catch (error) {
        console.error('Migration error:', error.message);
    } finally {
        await sequelize.close();
    }
}

migrate();
