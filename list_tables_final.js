const { sequelize } = require('./backend/src/config/database');
async function run() {
  try {
    const [results] = await sequelize.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log('--- TABLES ---');
    results.forEach(r => console.log(r.table_name));
    console.log('--- END TABLES ---');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit();
  }
}
run();
