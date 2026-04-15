const { sequelize } = require('./src/config/database');
async function q() {
    try {
        console.log('--- Tables in public schema ---');
        const [tablesList] = await sequelize.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        const tableNames = tablesList.map(t => t.table_name);
        console.log(JSON.stringify(tableNames, null, 2));

        const tablesToInspect = ['inventory', 'inventories', 'orders', 'employees', 'risks', 'unified_risks'];
        for (const table of tablesToInspect) {
            if (tableNames.includes(table)) {
                try {
                    console.log(`--- Schema for ${table} ---`);
                    const [cols] = await sequelize.query(`
                        SELECT column_name, data_type, is_nullable, column_default
                        FROM information_schema.columns
                        WHERE table_name = '${table}'
                        ORDER BY ordinal_position
                    `);
                    console.log(JSON.stringify(cols, null, 2));
                } catch (e) {
                    console.log(`Table ${table} inspection error: ${e.message}`);
                }
            } else {
                console.log(`Table ${table} does not exist.`);
            }
        }
    } catch (err) {
        console.error('Schema inspection failed:', err.message);
    } finally {
        process.exit(0);
    }
}
q();
