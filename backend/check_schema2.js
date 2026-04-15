const { sequelize } = require('./src/config/database');
async function run() {
  try {
    const res = await sequelize.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE column_name IN ('customer_id', 'employee_id', 'assigned_employee_id', 'order_id', 'inventory_item_id', 'item_id', 'id') 
      AND table_name IN ('orders', 'customers', 'employees', 'inventory_assets', 'order_items')
    `);
    console.log(JSON.stringify(res[0], null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
