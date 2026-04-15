const { sequelize } = require('./src/config/database');

async function chk() {
    try {
        await sequelize.authenticate();
        const [res] = await sequelize.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'audit_logs'");
        console.table(res.filter(r => r.column_name === 'changes' || r.column_name === 'metadata'));
    } catch (e) {
        console.error(e);
    } finally {
        await sequelize.close();
    }
}
chk();
