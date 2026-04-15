const { sequelize } = require('./src/config/database');

async function migrate() {
    try {
        console.log('Skipping pgvector extension installation (not found natively).');
        
        const tables = ['orders', 'shipments', 'risks', 'audit_logs', 'daily_summaries'];
        
        for (const table of tables) {
            console.log(`Adding embedding (JSONB) to ${table}...`);
            try {
                await sequelize.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS embedding JSONB`);
                console.log(`Successfully updated ${table}`);
            } catch (err) {
                console.warn(`Could not update ${table}:`, err.message);
            }
        }
        console.log('Migration complete.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
