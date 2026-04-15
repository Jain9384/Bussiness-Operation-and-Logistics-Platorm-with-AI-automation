const { sequelize } = require('./backend/src/config/database');

async function fixAuditLogsTable() {
  try {
    console.log('Adding embedding column to audit_logs table...');
    await sequelize.query('ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS embedding JSONB;');
    console.log('Successfully added embedding column.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to fix audit_logs table:', err.message);
    process.exit(1);
  }
}

fixAuditLogsTable();
