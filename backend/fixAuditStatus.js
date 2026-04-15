const { sequelize } = require('./src/config/database');

async function fixAuditColumns() {
    console.log('--- Adding Missing Audit Status Column ---');
    try {
        // 1. Add status if missing
        await sequelize.query('ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT \'success\'');
        
        // 2. Add event_type alias if needed (optional since I use domain/operation now)
        
        console.log('✅ Column added successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Fix failed:', error);
        process.exit(1);
    }
}

fixAuditColumns();
