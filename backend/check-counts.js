
const { sequelize } = require('./src/config/database');
async function q() {
    try {
        const tables = [
            'inventories', 'products', 'stock_movements',
            'inventory_history', 'inventory_requests',
            'low_stock_alerts', 'purchase_orders',
            'orders', 'order_items'
        ];
        const results = {};
        for (const table of tables) {
            try {
                const [res] = await sequelize.query(`SELECT count(*) FROM ${table}`);
                results[table] = res[0].count;
            } catch (err) {
                results[table] = 'Error: ' + err.message;
            }
        }
        console.log(JSON.stringify(results, null, 2));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
q();
