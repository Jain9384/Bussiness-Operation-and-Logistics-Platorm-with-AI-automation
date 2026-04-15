/**
 * Create Risk Tables
 * Simple migration script
 */

const { sequelize } = require('../src/models');

async function createRiskTables() {
    try {
        console.log('\n=== Creating Risk Detection Tables ===\n');

        // Drop existing table
        await sequelize.query(`DROP TABLE IF EXISTS risk_records CASCADE;`);
        console.log('   ✅ Dropped existing table (if any)');

        // Create risk_records table
        await sequelize.query(`
            CREATE TABLE risk_records (
                risk_id SERIAL PRIMARY KEY,
                risk_type VARCHAR(50) NOT NULL,
                raw_score DECIMAL(10, 2) NOT NULL,
                normalized_score DECIMAL(3, 1) NOT NULL,
                severity VARCHAR(20) NOT NULL,
                reference_id INTEGER,
                reference_type VARCHAR(50),
                risk_factors JSONB,
                source_job_id VARCHAR(100),
                detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP,
                status VARCHAR(20) NOT NULL DEFAULT 'active',
                is_advisory BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT risk_type_check CHECK (risk_type IN ('delivery_delay', 'inventory_shortage', 'revenue_decline', 'cart_abandonment', 'unusual_orders')),
                CONSTRAINT severity_check CHECK (severity IN ('low', 'medium', 'high')),
                CONSTRAINT status_check CHECK (status IN ('active', 'acknowledged', 'resolved')),
                CONSTRAINT score_check CHECK (normalized_score >= 0 AND normalized_score <= 10)
            );
        `);
        console.log('   ✅ risk_records table created');

        // Create indexes one by one
        await sequelize.query(`CREATE INDEX idx_risk_type ON risk_records(risk_type);`);
        await sequelize.query(`CREATE INDEX idx_risk_severity ON risk_records(severity);`);
        await sequelize.query(`CREATE INDEX idx_risk_status ON risk_records(status);`);
        await sequelize.query(`CREATE INDEX idx_risk_detected_at ON risk_records(detected_at);`);
        await sequelize.query(`CREATE INDEX idx_risk_normalized_score ON risk_records(normalized_score);`);
        console.log('   ✅ Indexes created');

        // Add risk fields to alerts table
        try {
            await sequelize.query(`ALTER TABLE alerts ADD COLUMN risk_score DECIMAL(3, 1);`);
            console.log('   ✅ Added risk_score to alerts');
        } catch (e) {
            console.log('   ℹ️  risk_score column already exists');
        }

        try {
            await sequelize.query(`ALTER TABLE alerts ADD COLUMN escalation_level INTEGER DEFAULT 0;`);
            console.log('   ✅ Added escalation_level to alerts');
        } catch (e) {
            console.log('   ℹ️  escalation_level column already exists');
        }

        try {
            await sequelize.query(`ALTER TABLE alerts ADD COLUMN escalated_at TIMESTAMP;`);
            console.log('   ✅ Added escalated_at to alerts');
        } catch (e) {
            console.log('   ℹ️  escalated_at column already exists');
        }

        console.log('\n✅ Risk detection tables created successfully!\n');
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error);
        await sequelize.close();
        process.exit(1);
    }
}

createRiskTables();
