const { sequelize } = require('./src/config/database');

async function check() {
    try {
        const [results] = await sequelize.query("SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'customers'");
        console.log('--- customers COLS ---');
        console.log(JSON.stringify(results, null, 2));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
