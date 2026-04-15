const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function fetchTypes() {
  const result = {};
  const tables = ['orders', 'order_items', 'inventory_assets', 'order_pipeline', 'customers', 'employees'];
  for (let table of tables) {
      const res = await sequelize.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '${table}'`);
      result[table] = res[0].reduce((acc, row) => ({ ...acc, [row.column_name]: row.data_type }), {});
  }
  
  console.log("Order.order_id:", result['orders']['order_id']);
  console.log("items.order_id:", result['order_items']['order_id']);
  
  console.log("items.inventory_item_id:", result['order_items']['inventory_item_id']);
  console.log("items->asset.id:", result['inventory_assets']['id']);
  
  console.log("pipeline_history.order_id:", result['order_pipeline']['order_id']);
  
  console.log("Order.customer_id:", result['orders']['customer_id']);
  console.log("customer.customer_id:", result['customers']['customer_id']);
  
  console.log("Order.assigned_employee_id:", result['orders']['assigned_employee_id']);
  console.log("assigned_employee.employee_id:", result['employees']['employee_id']);
  
  process.exit(0);
}
fetchTypes();
