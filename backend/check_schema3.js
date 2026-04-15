const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  const res = await sequelize.query(`SELECT table_name, column_name, data_type FROM information_schema.columns WHERE column_name IN ('customer_id', 'employee_id', 'assigned_employee_id', 'order_id') AND table_name IN ('orders', 'customers', 'employees')`);
  console.log(JSON.stringify(res[0], null, 2));
  process.exit(0);
}
run();
