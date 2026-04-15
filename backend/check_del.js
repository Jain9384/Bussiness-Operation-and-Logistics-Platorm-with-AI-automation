const { sequelize } = require('./src/config/database');
async function check() {
    try {
        const models = ['delivery_risks', 'order_risk_assessments', 'logistics', 'shipments', 'trackings', 'order_items', 'order_pipeline', 'orders'];
        for (let table of models) {
            const res = await sequelize.query(`SELECT data_type FROM information_schema.columns WHERE table_name = '${table}' AND column_name = 'order_id'`);
            if (res[0].length > 0) {
                console.log(`${table}.order_id: ${res[0][0].data_type}`);
            } else {
                console.log(`${table}.order_id: NOT FOUND`);
            }
        }
    } finally {
        process.exit(0);
    }
}
check();
