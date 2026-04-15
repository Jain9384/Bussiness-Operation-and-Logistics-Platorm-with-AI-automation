const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function check() {
    try {
        const res = await sequelize.query(`SELECT table_name, data_type FROM information_schema.columns WHERE column_name = 'order_id'`);
        console.log(JSON.stringify(res[0], null, 2));
    } finally {
        process.exit(0);
    }
}
check();
