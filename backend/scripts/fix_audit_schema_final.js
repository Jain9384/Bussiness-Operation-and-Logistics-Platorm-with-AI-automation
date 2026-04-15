const { sequelize } = require('../src/config/database');

async function fixAuditSchema() {
    try {
        await sequelize.authenticate();
        console.log('Synchronizing Audit Ledger Schema...');

        // 1. Ensure all modern columns exist and have correct types
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "principal_agent" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "user_role" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "reference_id" TEXT');
        await sequelize.query('ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "status" TEXT DEFAULT \'success\'');
        
        // Fix user_id type - must drop FK constraint first if it exists
        try {
            await sequelize.query('ALTER TABLE "audit_logs" DROP CONSTRAINT IF EXISTS "audit_logs_user_id_fkey"');
            await sequelize.query('ALTER TABLE "audit_logs" ALTER COLUMN "user_id" TYPE TEXT USING "user_id"::TEXT');
            console.log('✅ Adjusted user_id column and dropped constraint.');
        } catch (fkError) {
            console.warn('⚠️ Warning handling user_id column:', fkError.message);
        }

        
        // 2. Handle potential legacy column migrations
        const [columns] = await sequelize.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs'");
        const columnNames = columns.map(c => c.column_name);

        if (columnNames.includes('user_email') && !columnNames.includes('principal_agent')) {
            console.log('Migrating user_email -> principal_agent');
            await sequelize.query('UPDATE "audit_logs" SET "principal_agent" = "user_email" WHERE "principal_agent" IS NULL');
        }

        if (columnNames.includes('action') && !columnNames.includes('operation')) {
            console.log('Migrating action -> operation');
            await sequelize.query('UPDATE "audit_logs" SET "operation" = "action" WHERE "operation" IS NULL');
        }

        console.log('✅ Audit Ledger Schema Fixed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Schema fix failed:', error.message);
        process.exit(1);
    }
}

fixAuditSchema();
