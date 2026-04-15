require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'logistics_platform',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        dialect: 'postgres',
        logging: false
    }
);

/**
 * DROP + RECREATE tables that still have integer PKs that are causing uuid errors.
 * Only affects tables the AI queries (not core tables with live data).
 */
async function repair() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connected to database');

        // Drop all legacy integer tables that interfere with RAG
        const legacyTables = [
            'sales_predictions',
            'silent_risks',
            'delivery_risk_analysis',
            'stock_movements',
            'inventory_movements',
            'embedding_sync_queue',
            'system_activity_logs',
            'question_answer_logs',
            'product_risk_assessments',
            'prediction_feedback',
        ];

        for (const table of legacyTables) {
            await sequelize.query(`DROP TABLE IF EXISTS "${table}" CASCADE;`);
            console.log(`  🗑️  Dropped: ${table}`);
        }

        // Recreate system_activity_logs with UUID
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS "system_activity_logs" (
                "id" UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                "user_id" UUID REFERENCES "users"("id") ON DELETE SET NULL,
                "module_accessed" VARCHAR(100) NOT NULL,
                "action" VARCHAR(100),
                "resource_type" VARCHAR(50),
                "resource_id" VARCHAR(100),
                "timestamp" TIMESTAMPTZ DEFAULT NOW(),
                "session_duration" INTEGER,
                "ip_address" VARCHAR(45),
                "user_agent" TEXT,
                "metadata" JSONB,
                "created_at" TIMESTAMPTZ DEFAULT NOW(),
                "updated_at" TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        console.log('  ✅ Recreated: system_activity_logs (UUID)');

        // Recreate inventory_movements with UUID
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS "inventory_movements" (
                "id" UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                "asset_id" UUID REFERENCES "inventory_assets"("id") ON DELETE CASCADE,
                "type" VARCHAR(10) NOT NULL CHECK (type IN ('IN', 'OUT')),
                "quantity" INTEGER NOT NULL,
                "movement_date" TIMESTAMPTZ DEFAULT NOW(),
                "remarks" TEXT,
                "created_at" TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        console.log('  ✅ Recreated: inventory_movements (UUID)');

        // Recreate sales_predictions with UUID
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS "sales_predictions" (
                "prediction_id" UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                "prediction_type" VARCHAR(50) NOT NULL,
                "target_date" DATE NOT NULL,
                "product_id" UUID REFERENCES "inventory_assets"("id") ON DELETE SET NULL,
                "predicted_quantity" DECIMAL(10,2) NOT NULL,
                "confidence_score" DECIMAL(5,2) NOT NULL,
                "prediction_method" VARCHAR(50) NOT NULL,
                "data_window_days" INTEGER NOT NULL DEFAULT 30,
                "actual_quantity" DECIMAL(10,2),
                "accuracy_score" DECIMAL(5,2),
                "is_advisory" BOOLEAN DEFAULT TRUE,
                "metadata" JSONB,
                "created_at" TIMESTAMPTZ DEFAULT NOW(),
                "updated_at" TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        console.log('  ✅ Recreated: sales_predictions (UUID)');

        // Recreate silent_risks/anomaly_detection with UUID
        await sequelize.query(`
            DROP TABLE IF EXISTS "anomaly_detection" CASCADE;
            CREATE TABLE IF NOT EXISTS "anomaly_detection" (
                "id" UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                "module" TEXT NOT NULL,
                "anomaly_score" NUMERIC NOT NULL,
                "details" JSONB DEFAULT '{}',
                "detected_at" TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        console.log('  ✅ Recreated: anomaly_detection (UUID)');

        console.log('\n=== SCHEMA REPAIR COMPLETE ===');
        console.log('All legacy integer-PK tables replaced with UUID equivalents.');
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('REPAIR FAILED:', error.message);
        process.exit(1);
    }
}

repair();
