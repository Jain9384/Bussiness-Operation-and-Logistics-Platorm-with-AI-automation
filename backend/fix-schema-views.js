require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function createViews() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    await sequelize.query('CREATE OR REPLACE VIEW login_logs AS SELECT * FROM user_login_logs');
    console.log('login_logs view created, mapping to user_login_logs');
    
    await sequelize.query('CREATE OR REPLACE VIEW risk_scores AS SELECT * FROM risks');
    console.log('risk_scores view created, mapping to risks');

    await sequelize.query('CREATE OR REPLACE VIEW inventory AS SELECT * FROM inventory_assets');
    console.log('inventory view created, mapping to inventory_assets');

    console.log('✅ Master Prompt schemas successfully aligned via views.');
  } catch(e) {
    console.error('Error creating views:', e);
  } finally {
    process.exit(0);
  }
}

createViews();
