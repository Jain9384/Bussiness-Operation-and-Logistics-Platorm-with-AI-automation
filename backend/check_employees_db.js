const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  try {
    const statuses = await sequelize.query("SELECT DISTINCT status FROM employees");
    console.log('Statuses:', statuses[0]);
    const counts = await sequelize.query("SELECT status, count(*) FROM employees GROUP BY status");
    console.log('Counts:', counts[0]);
    const firstFew = await sequelize.query("SELECT employee_id, first_name, last_name, status FROM employees LIMIT 5");
    console.log('Sample Employees:', firstFew[0]);
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
