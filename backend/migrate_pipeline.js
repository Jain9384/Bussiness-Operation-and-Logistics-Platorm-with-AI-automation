const { sequelize } = require('./src/config/database');
async function migrate() {
    try {
        await sequelize.query(`DELETE FROM order_pipeline WHERE order_id IS NOT NULL`);
        await sequelize.query(`ALTER TABLE order_pipeline ALTER COLUMN order_id TYPE integer USING NULL`);
        console.log('Successfully altered order_pipeline.order_id to integer!');
    } catch (e) {
        console.error('MIGRATION ERROR:', e);
    }
    process.exit(0);
}
migrate();
