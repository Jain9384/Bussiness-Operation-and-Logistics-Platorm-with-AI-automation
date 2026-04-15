const { sequelize } = require('./src/config/database');
async function q() {
    const tables = ['inventory', 'employees', 'orders', 'risks', 'unified_risks', 'risk_records'];
    for (const t of tables) {
        try {
            const [cols] = await sequelize.query(`
                SELECT column_name, data_type, is_nullable, column_default 
                FROM information_schema.columns 
                WHERE table_name = '${t}'
            `);
            if (cols.length > 0) {
                console.log(`SCHEMA_${t}:`, JSON.stringify(cols, null, 2));
            } else {
                console.warn(`SCHEMA_${t}: No columns found (table might not exist)`);
            }
        } catch (e) {
            console.error(`ERROR_${t}:`, e.message);
        }
    }
    process.exit(0);
}
q();
