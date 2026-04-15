const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;

async function migrate() {
    console.log('Running comprehensive schema migrations...\n');
    
    const migrations = [
        // Fix chat_history.user_id: UUID -> INTEGER to match users.user_id
        {
            name: 'chat_history.user_id UUID -> INTEGER',
            sql: `ALTER TABLE chat_history ALTER COLUMN user_id TYPE integer USING NULL`
        },
        // Fix delivery_risk_analysis.order_id if exists
        {
            name: 'delivery_risk_analysis.order_id check',
            sql: `DO $$ BEGIN
                IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='delivery_risk_analysis' AND column_name='order_id' AND data_type='uuid') THEN
                    ALTER TABLE delivery_risk_analysis ALTER COLUMN order_id TYPE integer USING NULL;
                END IF; END $$`
        },
        // Fix tracking.order_id if it's UUID
        {
            name: 'tracking.order_id check',
            sql: `DO $$ BEGIN
                IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracking' AND column_name='order_id' AND data_type='uuid') THEN
                    ALTER TABLE tracking ALTER COLUMN order_id TYPE integer USING NULL;
                END IF; END $$`
        },
        // Fix logistics.order_id if it's UUID
        {
            name: 'logistics.order_id check',
            sql: `DO $$ BEGIN
                IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='logistics' AND column_name='order_id' AND data_type='uuid') THEN
                    ALTER TABLE logistics ALTER COLUMN order_id TYPE integer USING NULL;
                END IF; END $$`
        }
    ];

    for (const migration of migrations) {
        try {
            await sequelize.query(migration.sql);
            console.log(`✅ ${migration.name}`);
        } catch (e) {
            console.log(`⚠️  ${migration.name}: ${e.message}`);
        }
    }

    console.log('\n✅ Migrations complete. Verifying...');
    
    // Verify chat_history
    const res = await sequelize.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'chat_history' AND column_name = 'user_id'`);
    console.log(`chat_history.user_id type: ${res[0][0]?.data_type}`);
    
    process.exit(0);
}

migrate().catch(e => { console.error('Migration failed:', e); process.exit(1); });
