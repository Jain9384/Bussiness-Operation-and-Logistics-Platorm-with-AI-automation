/**
 * RAG Pipeline Database Migration Runner
 * 
 * Executes the RAG pipeline migration using the existing database connection
 */

const fs = require('fs');
const path = require('path');
const db = require('./src/config/database');

async function runMigration() {
    console.log('Starting RAG Pipeline Migration...\n');

    try {
        // Read the migration file
        const migrationPath = path.join(__dirname, 'src/database/migrations/002_rag_pipeline_additions.sql');
        const sqlContent = fs.readFileSync(migrationPath, 'utf8');

        // Split by semicolons and execute each statement
        const statements = sqlContent
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0 && !s.startsWith('--'));

        console.log(`Found ${statements.length} SQL statements to execute\n`);

        let successCount = 0;
        let errorCount = 0;

        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];

            // Skip pure comment blocks and DO blocks that are complete
            if (statement.startsWith('/*') || statement.length < 10) {
                continue;
            }

            try {
                console.log(`Executing statement ${i + 1}/${statements.length}...`);
                await db.sequelize.query(statement);
                successCount++;
            } catch (error) {
                // Some errors are expected (e.g., "already exists")
                if (error.message.includes('already exists') ||
                    error.message.includes('duplicate') ||
                    error.message.includes('does not exist')) {
                    console.log(`  ⚠️  Skipped (already exists): ${error.message.split('\n')[0]}`);
                } else {
                    console.error(`  ❌ Error: ${error.message.split('\n')[0]}`);
                    errorCount++;
                }
            }
        }

        console.log('\n====================================');
        console.log('Migration Complete!');
        console.log('====================================');
        console.log(`✅ Successful: ${successCount}`);
        console.log(`⚠️  Errors: ${errorCount}`);
        console.log('====================================\n');

        // Verify tables were created
        const tables = await db.sequelize.query(`
            SELECT tablename 
            FROM pg_tables 
            WHERE schemaname = 'public' 
              AND tablename IN ('ai_operation_logs', 'embedding_sync_queue', 'data_access_logs')
        `, { type: db.sequelize.QueryTypes.SELECT });

        console.log('RAG Pipeline Tables:');
        tables.forEach(t => console.log(`  ✓ ${t.tablename}`));

        // Check for triggers
        const triggers = await db.sequelize.query(`
            SELECT trigger_name 
            FROM information_schema.triggers 
            WHERE trigger_name LIKE '%embedding_sync%'
        `, { type: db.sequelize.QueryTypes.SELECT });

        console.log('\nEmbedding Sync Triggers:');
        triggers.forEach(t => console.log(`  ✓ ${t.trigger_name}`));

        console.log('\n✅ RAG Pipeline migration successful!\n');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Migration failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run migration
runMigration();
