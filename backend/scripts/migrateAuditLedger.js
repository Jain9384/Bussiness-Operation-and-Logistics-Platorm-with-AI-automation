const { sequelize } = require('../src/config/database');

async function run() {
    try {
        await sequelize.authenticate();
        console.log('Migrating Audit Ledger...');

        // 1. Rename columns if necessary
        const [columns] = await sequelize.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs'");
        const columnNames = columns.map(c => c.column_name);

        if (columnNames.includes('module') && !columnNames.includes('entity_type')) {
            await sequelize.query('ALTER TABLE "audit_logs" RENAME COLUMN "module" TO "entity_type"');
        }
        if (columnNames.includes('action') && !columnNames.includes('event_type')) {
            await sequelize.query('ALTER TABLE "audit_logs" RENAME COLUMN "action" TO "event_type"');
        }

        // 2. Add new columns
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "user_email" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "user_role" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "reference_id" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "metadata" JSONB DEFAULT \'{}\'');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMPTZ DEFAULT NOW()');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMPTZ DEFAULT NOW()');

        console.log('Audit Ledger Migrated Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error.message);
        process.exit(1);
    }
}

run();
