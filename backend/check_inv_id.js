const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  const res = await sequelize.query(`SELECT data_type FROM information_schema.columns WHERE table_name = 'inventory_assets' AND column_name = 'id'`);
  console.log('inventory_assets.id type:', res[0]);
  process.exit(0);
}
run();
