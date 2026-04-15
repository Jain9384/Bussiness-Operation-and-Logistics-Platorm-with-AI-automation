const { sequelize } = require('./src/config/database');
async function migrateAll() {
    const tables = ['shipments', 'order_risk_embeddings', 'revenues', 'revenue'];
    for (let table of tables) {
        try {
            await sequelize.query(`DELETE FROM ${table} WHERE order_id IS NOT NULL`);
            await sequelize.query(`ALTER TABLE ${table} ALTER COLUMN order_id TYPE integer USING NULL`);
            console.log(`Successfully altered ${table}.order_id to integer!`);
        } catch (e) {
            console.error(`MIGRATION ERROR for ${table}:`, e.message);
        }
    }
    process.exit(0);
}
migrateAll();
