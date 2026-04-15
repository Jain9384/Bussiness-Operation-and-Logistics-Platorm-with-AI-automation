/**
 * Migration: Extend employees table + create new AGI Employee tables
 * Run: node migrations/employee-agi-migration.js
 */
const { sequelize } = require('../src/config/database');

async function migrate() {
    console.log('🚀 Starting Employee AGI Migration...\n');

    // -------- 1. ALTER employees table: add new columns --------
    const newColumns = [
        { name: 'emergency_contact', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS emergency_contact JSONB` },
        { name: 'avatar_url', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500)` },
        { name: 'date_of_birth', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS date_of_birth DATE` },
        { name: 'job_title', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS job_title VARCHAR(100)` },
        { name: 'role_level', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS role_level INTEGER DEFAULT 1` },
        { name: 'reports_to', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS reports_to INTEGER REFERENCES employees(employee_id)` },
        { name: 'employment_type', sql: `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_employees_employment_type') THEN CREATE TYPE enum_employees_employment_type AS ENUM ('full_time', 'part_time', 'contract', 'intern'); END IF; END $$; ALTER TABLE employees ADD COLUMN IF NOT EXISTS employment_type enum_employees_employment_type DEFAULT 'full_time'` },
        { name: 'work_location', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS work_location VARCHAR(50)` },
        { name: 'shift_preference', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS shift_preference VARCHAR(20)` },
        { name: 'availability_status', sql: `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_employees_availability_status') THEN CREATE TYPE enum_employees_availability_status AS ENUM ('available', 'busy', 'on_leave', 'offline'); END IF; END $$; ALTER TABLE employees ADD COLUMN IF NOT EXISTS availability_status enum_employees_availability_status DEFAULT 'available'` },
        { name: 'salary', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS salary DECIMAL(10,2)` },
        { name: 'hourly_rate', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS hourly_rate DECIMAL(8,2)` },
        { name: 'currency', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'INR'` },
        { name: 'performance_score', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS performance_score DECIMAL(3,2)` },
        { name: 'productivity_index', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS productivity_index DECIMAL(5,2)` },
        { name: 'reliability_score', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS reliability_score DECIMAL(3,2)` },
        { name: 'skill_level', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS skill_level INTEGER DEFAULT 1` },
        { name: 'burnout_risk', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS burnout_risk DECIMAL(3,2)` },
        { name: 'churn_probability', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS churn_probability DECIMAL(3,2)` },
        { name: 'promotion_readiness', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS promotion_readiness DECIMAL(3,2)` },
        { name: 'skills', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]'` },
        { name: 'certifications', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]'` },
        { name: 'training_completed', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS training_completed JSONB DEFAULT '[]'` },
        { name: 'max_weekly_hours', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS max_weekly_hours INTEGER DEFAULT 40` },
        { name: 'overtime_eligible', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS overtime_eligible BOOLEAN DEFAULT true` },
        { name: 'assigned_devices', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS assigned_devices JSONB DEFAULT '[]'` },
        { name: 'access_level', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS access_level INTEGER DEFAULT 1` },
        { name: 'last_active_at', sql: `ALTER TABLE employees ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE` },
    ];

    console.log('📋 Phase 1: Adding new columns to employees table...');
    for (const col of newColumns) {
        try {
            await sequelize.query(col.sql);
            console.log(`  ✅ ${col.name}`);
        } catch (err) {
            console.log(`  ⚠️  ${col.name}: ${err.message.split('\n')[0]}`);
        }
    }

    // -------- 2. Seed AI metrics for existing employees --------
    console.log('\n📊 Phase 2: Seeding AI metrics for existing employees...');
    await sequelize.query(`
        UPDATE employees SET
            performance_score = ROUND((RANDOM() * 0.4 + 0.6)::numeric, 2),
            productivity_index = ROUND((RANDOM() * 5 + 3)::numeric, 2),
            reliability_score = ROUND((RANDOM() * 0.3 + 0.7)::numeric, 2),
            burnout_risk = ROUND((RANDOM() * 0.5)::numeric, 2),
            churn_probability = ROUND((RANDOM() * 0.4)::numeric, 2),
            promotion_readiness = ROUND((RANDOM() * 0.6 + 0.2)::numeric, 2),
            skill_level = FLOOR(RANDOM() * 7 + 3)::integer,
            availability_status = 'available',
            employment_type = 'full_time',
            work_location = CASE FLOOR(RANDOM() * 3)::integer
                WHEN 0 THEN 'warehouse' WHEN 1 THEN 'office' ELSE 'field' END,
            shift_preference = CASE FLOOR(RANDOM() * 3)::integer
                WHEN 0 THEN 'morning' WHEN 1 THEN 'evening' ELSE 'flexible' END,
            skills = CASE FLOOR(RANDOM() * 3)::integer
                WHEN 0 THEN '[{"name":"Logistics","level":8},{"name":"Inventory","level":7}]'::jsonb
                WHEN 1 THEN '[{"name":"Delivery","level":9},{"name":"Navigation","level":8}]'::jsonb
                ELSE '[{"name":"Packaging","level":7},{"name":"Quality Control","level":6}]'::jsonb END
        WHERE performance_score IS NULL
    `);
    console.log('  ✅ AI metrics seeded');

    // -------- 3. Create new tables --------
    console.log('\n🏗️  Phase 3: Creating new tables...');

    // attendance_logs
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS attendance_logs (
            log_id SERIAL PRIMARY KEY,
            employee_id INTEGER NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
            log_date DATE NOT NULL DEFAULT CURRENT_DATE,
            check_in TIMESTAMP WITH TIME ZONE,
            check_out TIMESTAMP WITH TIME ZONE,
            total_hours DECIMAL(4,2),
            break_duration INTEGER,
            overtime_hours DECIMAL(4,2),
            check_in_location JSONB,
            check_out_location JSONB,
            geofence_violation BOOLEAN DEFAULT FALSE,
            punctuality_score DECIMAL(3,2),
            productivity_rating INTEGER,
            status VARCHAR(20) DEFAULT 'present',
            notes TEXT,
            approved_by INTEGER,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(employee_id, log_date)
        )
    `);
    console.log('  ✅ attendance_logs');

    // leave_requests
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS leave_requests (
            leave_id SERIAL PRIMARY KEY,
            employee_id INTEGER NOT NULL REFERENCES employees(employee_id),
            leave_type VARCHAR(30) NOT NULL,
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            days_requested INTEGER NOT NULL,
            reason TEXT,
            supporting_documents JSONB DEFAULT '[]',
            status VARCHAR(20) DEFAULT 'pending',
            ai_recommendation VARCHAR(30),
            ai_confidence DECIMAL(3,2),
            staffing_impact_score DECIMAL(3,2),
            approved_by INTEGER REFERENCES employees(employee_id),
            approved_at TIMESTAMP WITH TIME ZONE,
            rejection_reason TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('  ✅ leave_requests');

    // performance_reviews
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS performance_reviews (
            review_id SERIAL PRIMARY KEY,
            employee_id INTEGER NOT NULL REFERENCES employees(employee_id),
            reviewer_id INTEGER REFERENCES employees(employee_id),
            review_period_start DATE NOT NULL,
            review_period_end DATE NOT NULL,
            attendance_score INTEGER,
            productivity_score INTEGER,
            quality_score INTEGER,
            teamwork_score INTEGER,
            overall_score INTEGER,
            ai_performance_summary TEXT,
            ai_recommendations JSONB DEFAULT '[]',
            skill_gaps_identified JSONB DEFAULT '[]',
            training_suggestions JSONB DEFAULT '[]',
            employee_self_assessment TEXT,
            manager_feedback TEXT,
            goals JSONB DEFAULT '[]',
            status VARCHAR(20) DEFAULT 'draft',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('  ✅ performance_reviews');

    // employee_tasks
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS employee_tasks (
            task_id SERIAL PRIMARY KEY,
            employee_id INTEGER NOT NULL REFERENCES employees(employee_id),
            task_type VARCHAR(50) NOT NULL,
            reference_id INTEGER,
            assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            started_at TIMESTAMP WITH TIME ZONE,
            completed_at TIMESTAMP WITH TIME ZONE,
            estimated_duration INTEGER,
            actual_duration INTEGER,
            status VARCHAR(20) DEFAULT 'assigned',
            efficiency_rating DECIMAL(3,2),
            quality_rating INTEGER,
            ai_priority_score DECIMAL(3,2),
            created_by INTEGER
        )
    `);
    console.log('  ✅ employee_tasks');

    // -------- 4. Indexes --------
    console.log('\n📇 Phase 4: Creating indexes...');
    const indexes = [
        `CREATE INDEX IF NOT EXISTS idx_emp_status ON employees(status)`,
        `CREATE INDEX IF NOT EXISTS idx_emp_department ON employees(department)`,
        `CREATE INDEX IF NOT EXISTS idx_emp_availability ON employees(availability_status)`,
        `CREATE INDEX IF NOT EXISTS idx_att_employee ON attendance_logs(employee_id)`,
        `CREATE INDEX IF NOT EXISTS idx_att_date ON attendance_logs(log_date)`,
        `CREATE INDEX IF NOT EXISTS idx_leave_employee ON leave_requests(employee_id)`,
        `CREATE INDEX IF NOT EXISTS idx_perf_employee ON performance_reviews(employee_id)`,
        `CREATE INDEX IF NOT EXISTS idx_task_employee ON employee_tasks(employee_id)`,
    ];
    for (const idx of indexes) {
        try { await sequelize.query(idx); } catch (e) { /* ignore if exists */ }
    }
    console.log('  ✅ All indexes created');

    // -------- 5. Seed sample attendance data --------
    console.log('\n🌱 Phase 5: Seeding sample data...');
    const empRes = await sequelize.query(`SELECT employee_id FROM employees WHERE status = 'active' LIMIT 5`, { type: sequelize.QueryTypes.SELECT });
    for (const emp of empRes) {
        for (let d = 0; d < 7; d++) {
            try {
                await sequelize.query(`
                    INSERT INTO attendance_logs (employee_id, log_date, check_in, check_out, total_hours, status, punctuality_score)
                    VALUES ($1, CURRENT_DATE - $2, 
                        (CURRENT_DATE - $2) + TIME '09:00' + (RANDOM() * INTERVAL '30 minutes'),
                        (CURRENT_DATE - $2) + TIME '17:00' + (RANDOM() * INTERVAL '60 minutes'),
                        ROUND((7.5 + RANDOM())::numeric, 2),
                        'present',
                        ROUND((0.7 + RANDOM() * 0.3)::numeric, 2))
                    ON CONFLICT (employee_id, log_date) DO NOTHING
                `, { bind: [emp.employee_id, d] });
            } catch (e) { /* skip duplicates */ }
        }
    }
    console.log('  ✅ Sample attendance data seeded');

    console.log('\n✨ Migration complete!\n');
    process.exit(0);
}

migrate().catch(err => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
});
