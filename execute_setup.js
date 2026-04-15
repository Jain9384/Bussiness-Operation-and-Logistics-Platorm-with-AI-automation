const { sequelize } = require('./backend/src/config/database');
const fs = require('fs');
const path = require('path');

async function run() {
  try {
    const sqlPath = path.join(__dirname, 'backend', 'src', 'database', 'dashboard_setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Executing Dashboard Setup SQL...');
    await sequelize.query(sql);
    console.log('✅ Dashboard tables and triggers created successfully.');
  } catch (err) {
    console.error('❌ SQL Execution failed:', err);
  } finally {
    process.exit();
  }
}

run();
