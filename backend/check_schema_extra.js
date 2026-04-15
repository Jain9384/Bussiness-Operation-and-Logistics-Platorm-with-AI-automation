const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  try {
    const res = await sequelize.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE column_name = 'order_id'
      AND table_name IN ('trackings', 'delivery_risks')
    `);
    console.log(JSON.stringify(res[0], null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
