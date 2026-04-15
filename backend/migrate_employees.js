const { sequelize } = require('./src/config/database');
require('dotenv').config();

async function migrate() {
  try {
    console.log('Running ALTER TABLE for employees...');
    await sequelize.query(`
      ALTER TABLE employees
      ADD COLUMN IF NOT EXISTS email TEXT UNIQUE,
      ADD COLUMN IF NOT EXISTS phone TEXT,
      ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
      ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
      ADD COLUMN IF NOT EXISTS employment_type TEXT DEFAULT 'full_time',
      ADD COLUMN IF NOT EXISTS work_location TEXT,
      ADD COLUMN IF NOT EXISTS shift_preference TEXT,
      ADD COLUMN IF NOT EXISTS salary DECIMAL(10,2),
      ADD COLUMN IF NOT EXISTS hourly_rate DECIMAL(10,2),
      ADD COLUMN IF NOT EXISTS max_weekly_hours INT;
    `);
    console.log('Migration successful.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
