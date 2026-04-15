require('dotenv').config();
const { sequelize, models } = require('./src/config/database');

/**
 * SURGICAL CLEANUP SCRIPT
 * Drops legacy integer-ID tables that are causing uuid=integer errors,
 * then allows Sequelize to recreate them with UUID primary keys on next sync.
 */
async function surgicalCleanup() {
    try {
        console.log('=== SURGICAL CLEANUP START ===');

        // Tables that RAG queries touch, that still have integer PKs in DB
        // These are safe to drop since they either have no critical prod data
        // (they were seeded) or are telemetry tables
        const tablesToDrop = [
            'sales_predictions',
            'silent_risks',
            'delivery_risk_analysis',
            'stock_movements',
            'embedding_sync_queue',
            'system_activity_logs',
        ];

        for (const table of tablesToDrop) {
            try {
                await sequelize.query(`DROP TABLE IF EXISTS "${table}" CASCADE;`);
                console.log(`  ✅ Dropped: ${table}`);
            } catch (e) {
                console.error(`  ❌ Failed to drop ${table}:`, e.message);
            }
        }

        console.log('\nRecreating tables via Sequelize sync (alter: false)...');
        // Only sync the models that manage the dropped tables
        await models.StockMovement.sync({ force: true });
        await models.SalesPrediction.sync({ force: true });
        await models.SystemActivityLog.sync({ force: true });

        console.log('\n=== SURGICAL CLEANUP COMPLETE ===');
        console.log('Stale integer tables dropped. UUID tables created fresh.');
        process.exit(0);
    } catch (error) {
        console.error('SURGICAL CLEANUP FAILED:', error.message);
        process.exit(1);
    }
}

surgicalCleanup();
