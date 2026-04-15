const { sequelize } = require('./src/config/database');
const logger = require('./src/utils/logger');

async function migrateAuditSchema() {
    console.log('--- Audit Schema Modernization ---');
    try {
        // 1. Rename columns if they exist
        const migrations = [
            { old: 'module', new: 'domain' },
            { old: 'event_type', operation: 'operation' }, // Wait, typo in my thought, fixing below
        ];

        // Let's use a more robust way to check and rename
        const tableInfo = await sequelize.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs'");
        const columns = tableInfo[0].map(c => c.column_name);

        const tasks = [
            { old: 'entity_type', new: 'domain' },
            { old: 'action', new: 'operation' }
        ];

        for (const task of tasks) {
            if (columns.includes(task.old) && !columns.includes(task.new)) {
                console.log(`Renaming ${task.old} to ${task.new}...`);
                await sequelize.query(`ALTER TABLE audit_logs RENAME COLUMN "${task.old}" TO "${task.new}"`);
            } else {
                console.log(`Skipping ${task.old} (Already renamed or missing)`);
            }
        }

        // 2. Ensure indices exist
        console.log('Creating indices...');
        await sequelize.query('CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp)');
        await sequelize.query('CREATE INDEX IF NOT EXISTS idx_audit_domain ON audit_logs(domain)');

        console.log('✅ Migration successful.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrateAuditSchema();
