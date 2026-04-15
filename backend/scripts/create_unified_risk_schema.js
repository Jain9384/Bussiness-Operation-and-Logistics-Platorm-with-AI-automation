/**
 * Create Unified Risk Management Schema
 * Implements the comprehensive AGI Risk Intelligence Core DB tables
 */

const { sequelize } = require('../src/models');

async function createUnifiedRiskSchema() {
    try {
        console.log('\n=== Creating Unified Risk Intelligence Core Schema ===\n');

        // Drop existing tables to recreate
        await sequelize.query(`
            DROP TABLE IF EXISTS risk_metrics CASCADE;
            DROP TABLE IF EXISTS risk_correlations CASCADE;
            DROP TABLE IF EXISTS risk_predictions CASCADE;
            DROP TABLE IF EXISTS risk_mitigations CASCADE;
            DROP TABLE IF EXISTS risk_rules CASCADE;
            DROP TABLE IF EXISTS unified_risks CASCADE;
        `);
        console.log('   ✅ Dropped existing tables (if any)');

        // Note: PostgreSQL ENUMs are complex to update/drop. 
        // We'll use VARCHAR with CHECK constraints instead of ENUM types for easier migrations in this context.

        // 1. Main Risks Table
        await sequelize.query(`
            CREATE TABLE unified_risks (
                risk_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                risk_number VARCHAR(50) UNIQUE NOT NULL,
                
                -- Classification
                category VARCHAR(50) NOT NULL CHECK (category IN ('inventory', 'order', 'employee', 'supply_chain', 'financial', 'compliance', 'operational', 'security')),
                sub_category VARCHAR(50),
                severity VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (severity IN ('info', 'low', 'medium', 'high', 'critical')),
                status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'mitigating', 'resolved', 'expired')),
                
                -- Source
                source VARCHAR(50) NOT NULL DEFAULT 'real_time' CHECK (source IN ('real_time', 'predictive', 'anomaly_detection', 'manual')),
                source_module VARCHAR(50) NOT NULL,
                source_entity_id UUID,
                source_entity_type VARCHAR(50),
                
                -- Risk Details
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                impact_description TEXT,
                probability DECIMAL(3, 2) CHECK (probability >= 0 AND probability <= 1),
                impact_score INTEGER CHECK (impact_score >= 1 AND impact_score <= 10),
                
                -- Calculated Score
                risk_score DECIMAL(3, 1) GENERATED ALWAYS AS (
                    CASE 
                        WHEN probability IS NOT NULL AND impact_score IS NOT NULL 
                        THEN (probability * impact_score)::DECIMAL(3,1)
                        ELSE 5.0
                    END
                ) STORED,
                
                -- Temporal
                detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                predicted_at TIMESTAMP WITH TIME ZONE,
                expires_at TIMESTAMP WITH TIME ZONE,
                resolved_at TIMESTAMP WITH TIME ZONE,
                
                -- Location/Context
                warehouse_location VARCHAR(100),
                department VARCHAR(50),
                assigned_to UUID,
                
                -- AI Fields
                ai_confidence DECIMAL(3, 2),
                ai_prediction_horizon INTEGER,
                ai_anomaly_score DECIMAL(5, 2),
                ai_recommendations JSONB DEFAULT '[]'::jsonb,
                
                -- Aggregation
                parent_risk_id UUID REFERENCES unified_risks(risk_id),
                related_risks UUID[] DEFAULT '{}',
                correlation_score DECIMAL(3, 2),
                
                -- Metrics
                occurrence_count INTEGER DEFAULT 1,
                false_positive BOOLEAN DEFAULT FALSE,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ unified_risks table created');

        // 2. Risk Rules Configuration
        await sequelize.query(`
            CREATE TABLE risk_rules (
                rule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                rule_name VARCHAR(100) UNIQUE NOT NULL,
                category VARCHAR(50) NOT NULL CHECK (category IN ('inventory', 'order', 'employee', 'supply_chain', 'financial', 'compliance', 'operational', 'security')),
                sub_category VARCHAR(50),
                
                -- Rule Logic
                condition_type VARCHAR(50) NOT NULL,
                condition_config JSONB NOT NULL,
                
                -- Auto-mitigation
                auto_mitigate BOOLEAN DEFAULT FALSE,
                mitigation_action VARCHAR(100),
                requires_approval BOOLEAN DEFAULT TRUE,
                
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ risk_rules table created');

        // 3. Risk Mitigations
        await sequelize.query(`
            CREATE TABLE risk_mitigations (
                mitigation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                risk_id UUID NOT NULL REFERENCES unified_risks(risk_id) ON DELETE CASCADE,
                
                mitigation_type VARCHAR(50) NOT NULL,
                action_taken VARCHAR(255) NOT NULL,
                action_details JSONB,
                
                -- Execution
                executed_by UUID,
                executed_at TIMESTAMP WITH TIME ZONE,
                execution_status VARCHAR(20) DEFAULT 'pending' 
                    CHECK (execution_status IN ('pending', 'in_progress', 'completed', 'failed')),
                execution_result JSONB,
                
                -- Effectiveness
                effectiveness_score INTEGER CHECK (effectiveness_score BETWEEN 1 AND 10),
                resolved_risk BOOLEAN DEFAULT FALSE,
                
                -- AI Fields
                ai_recommended BOOLEAN DEFAULT FALSE,
                ai_confidence DECIMAL(3, 2),
                expected_outcome TEXT,
                actual_outcome TEXT,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ risk_mitigations table created');

        // 4. Risk Predictions (Time-series forecasting)
        await sequelize.query(`
            CREATE TABLE risk_predictions (
                prediction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                
                category VARCHAR(50) NOT NULL,
                sub_category VARCHAR(50),
                
                prediction_horizon TIMESTAMP WITH TIME ZONE NOT NULL,
                predicted_risk_score DECIMAL(3, 1) NOT NULL,
                confidence_interval JSONB,
                
                contributing_factors JSONB DEFAULT '[]'::jsonb,
                model_version VARCHAR(20),
                
                actual_risk_id UUID REFERENCES unified_risks(risk_id),
                prediction_accuracy DECIMAL(3, 2),
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ risk_predictions table created');

        // 5. System Risk Metrics (For dashboard)
        await sequelize.query(`
            CREATE TABLE risk_metrics (
                metric_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                metric_date DATE NOT NULL DEFAULT CURRENT_DATE,
                metric_hour INTEGER CHECK (metric_hour BETWEEN 0 AND 23),
                
                overall_risk_score DECIMAL(3, 1),
                active_risks_count INTEGER,
                critical_risks_count INTEGER,
                high_priority_count INTEGER,
                
                category_breakdown JSONB,
                trend_direction VARCHAR(10),
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                
                UNIQUE(metric_date, metric_hour)
            );
        `);
        console.log('   ✅ risk_metrics table created');

        // 6. Indexes
        await sequelize.query(`CREATE INDEX idx_urisks_cat ON unified_risks(category);`);
        await sequelize.query(`CREATE INDEX idx_urisks_sev ON unified_risks(severity);`);
        await sequelize.query(`CREATE INDEX idx_urisks_stat ON unified_risks(status);`);
        await sequelize.query(`CREATE INDEX idx_urisks_src ON unified_risks(source_module, source_entity_id);`);
        console.log('   ✅ Indexes created');

        // 7. Triggers for Risk Number & Metrics (using sequence & plpgsql)
        await sequelize.query(`
            DROP SEQUENCE IF EXISTS urisk_number_seq;
            CREATE SEQUENCE urisk_number_seq START 1;
            
            CREATE OR REPLACE FUNCTION generate_urisk_number()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.risk_number := 'RSK-' || TO_CHAR(CURRENT_DATE, 'YYYY') || '-' || 
                                  LPAD(NEXTVAL('urisk_number_seq')::TEXT, 4, '0');
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;

            DROP TRIGGER IF EXISTS trigger_urisk_number ON unified_risks;
            CREATE TRIGGER trigger_urisk_number
                BEFORE INSERT ON unified_risks
                FOR EACH ROW EXECUTE FUNCTION generate_urisk_number();
        `);
        console.log('   ✅ URL risk number trigger created');

        await sequelize.query(`
            CREATE OR REPLACE FUNCTION update_urisk_metrics()
            RETURNS TRIGGER AS $$
            BEGIN
                INSERT INTO risk_metrics (
                    metric_date, metric_hour, overall_risk_score, active_risks_count
                )
                SELECT 
                    CURRENT_DATE,
                    EXTRACT(HOUR FROM CURRENT_TIMESTAMP)::INTEGER,
                    COALESCE(AVG(risk_score), 0),
                    COUNT(*)
                FROM unified_risks
                WHERE status = 'active'
                ON CONFLICT (metric_date, metric_hour) 
                DO UPDATE SET
                    overall_risk_score = EXCLUDED.overall_risk_score,
                    active_risks_count = EXCLUDED.active_risks_count;
                
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;

            DROP TRIGGER IF EXISTS trigger_update_urisk_metrics ON unified_risks;
            CREATE TRIGGER trigger_update_urisk_metrics
                AFTER INSERT OR UPDATE ON unified_risks
                FOR EACH STATEMENT EXECUTE FUNCTION update_urisk_metrics();
        `);
        console.log('   ✅ Metrics trigger created');

        // 8. Seed Sample Risks
        console.log('\n   🌱 Seeding Demo Risks...');

        await sequelize.query(`
            INSERT INTO unified_risks (
                category, sub_category, severity, status, source, source_module,
                title, description, impact_description, probability, impact_score,
                warehouse_location, department, ai_confidence, ai_recommendations
            ) VALUES 
            (
                'inventory', 'low_stock', 'high', 'active', 'predictive', 'inventory',
                'Critical Stockout Predicted: AMD Ryzen 9',
                'Current stock of AMD Ryzen 9 7950X is 12 units. Consumption rate indicates stockout in 3 days.',
                'Potential revenue loss of $24,500 over next week.',
                0.92, 8,
                'WH-EAST-1', 'Electronics', 0.95,
                '[{"action": "Expedite emergency reorder from Supplier TechCorp", "confidence": 0.95, "auto_executable": false}]'::jsonb
            ),
            (
                'order', 'fraud_risk', 'critical', 'active', 'anomaly_detection', 'orders',
                'High Fraud Risk: ORD-2026-9921',
                'Multiple high-value electronics ordered with new credit card from high-risk IP address.',
                'Chargeback risk of $4,200.',
                0.88, 9,
                NULL, 'Fulfillment', 0.88,
                '[{"action": "Hold order and require biometric SMS verification", "confidence": 0.91, "auto_executable": true}]'::jsonb
            ),
            (
                'employee', 'burnout_risk', 'medium', 'active', 'predictive', 'employees',
                'Burnout Warning: Logistics Operator Team A',
                'Team A has worked average 52 hours/week for 3 consecutive weeks.',
                'Increased error rate and potential employee churn.',
                0.75, 6,
                'WH-SOUTH-2', 'Fulfillment', 0.82,
                '[{"action": "Reassign upcoming weekend shifts to Team C", "confidence": 0.80, "auto_executable": false}]'::jsonb
            ),
            (
                'supply_chain', 'weather_delay', 'high', 'active', 'predictive', 'supply_chain',
                'Cyclone Approaching Eastern Seaboard',
                'Category 3 Cyclone predicted to disrupt operations at WH-EAST-1.',
                'Delay of 450+ shipments by 48-72 hours.',
                0.95, 8,
                'WH-EAST-1', 'Logistics', 0.98,
                '[{"action": "Reroute outstanding inbound shipments to WH-CENTRAL", "confidence": 0.89, "auto_executable": true}]'::jsonb
            )
        `);
        console.log('   ✅ Seed data inserted');

        // Trigger metric update manually for seed data
        await sequelize.query(`
            INSERT INTO risk_metrics (
                metric_date, metric_hour, overall_risk_score, active_risks_count, critical_risks_count, high_priority_count, category_breakdown
            ) VALUES (
                CURRENT_DATE, EXTRACT(HOUR FROM CURRENT_TIMESTAMP)::INTEGER,
                7.2, 4, 1, 2, '{"inventory": 1, "order": 1, "employee": 1, "supply_chain": 1}'::jsonb
            )
            ON CONFLICT (metric_date, metric_hour) DO NOTHING;
        `);

        // Seed some timeline data (24h)
        for (let i = 1; i <= 24; i++) {
            await sequelize.query(`
                INSERT INTO risk_metrics (
                    metric_date, metric_hour, overall_risk_score, active_risks_count
                ) VALUES (
                    (CURRENT_TIMESTAMP - INTERVAL '${i} hours')::date, 
                    EXTRACT(HOUR FROM (CURRENT_TIMESTAMP - INTERVAL '${i} hours'))::INTEGER,
                    ${5 + (Math.random() * 3)},
                    ${Math.floor(Math.random() * 10) + 1}
                )
                ON CONFLICT (metric_date, metric_hour) DO NOTHING;
            `);
        }
        console.log('   ✅ Timeline history seeded');


        console.log('\n✅ Unified Risk Database initialized successfully!\n');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Database Initialization Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

createUnifiedRiskSchema();
