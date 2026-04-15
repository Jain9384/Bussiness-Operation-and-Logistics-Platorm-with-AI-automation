const { sequelize } = require('./src/config/database');
sequelize.options.logging = false;
async function run() {
  try {
    const res = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'chat_history'
    `);
    console.log(JSON.stringify(res[0], null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
