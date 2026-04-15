const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  try {
    const res = await sequelize.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE (column_name IN ('order_id', 'employee_id', 'assigned_employee_id', 'id'))
      AND table_name IN ('orders', 'employees', 'shipments', 'order_pipeline', 'order_items', 'delivery_risks', 'logistics', 'trackings', 'order_risk_assessments')
    `);
    console.log(JSON.stringify(res[0], null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
