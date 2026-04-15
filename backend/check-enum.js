const { sequelize } = require('./src/config/database');

async function main() {
  try {
    await sequelize.authenticate();
    
    // Check the enum values
    const [enumVals] = await sequelize.query(`
      SELECT e.enumlabel 
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid 
      WHERE t.typname = 'enum_orders_status'
      ORDER BY e.enumsortorder
    `);
    console.log('Current enum_orders_status values:');
    enumVals.forEach(v => console.log('  -', v.enumlabel));
    
    // Check what statuses exist in orders
    const [statuses] = await sequelize.query("SELECT DISTINCT status FROM orders");
    console.log('\nActual statuses in orders table:');
    statuses.forEach(s => console.log('  -', s.status));
    
  } catch (e) {
    console.error(e.message);
  } finally {
    await sequelize.close();
  }
}
main();
