const { sequelize } = require('./src/config/database');

async function check() {
    try {
        const [rows] = await sequelize.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public'
            AND table_name IN ('order_risk_assessments', 'supplier_performance', 'risks', 'orders', 'inventory_assets')
            ORDER BY table_name, column_name
        `);
        console.log('--- Database Column Types (JSON) ---');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('DB Check Failed:', error.message);
        process.exit(1);
    }
}

check();
