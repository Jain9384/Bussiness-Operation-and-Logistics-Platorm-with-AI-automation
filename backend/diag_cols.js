const { sequelize } = require('./src/config/database');
require('dotenv').config();

async function checkCols() {
  try {
    const [results] = await sequelize.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'employees'");
    console.log('COLUMNS:', JSON.stringify(results, null, 2));
    
    const [sample] = await sequelize.query("SELECT * FROM employees LIMIT 1");
    console.log('SAMPLE ROW:', JSON.stringify(sample, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkCols();
