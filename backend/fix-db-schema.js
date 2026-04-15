const { sequelize } = require('./src/config/database');

async function fixDB() {
    console.log('--- Database Stabilization Tool ---');

    try {
        await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
        console.log('✅ UUID Extension Checked');

        // Create explicit chat_history table if missing
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS chat_history (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID,
                session_id UUID,
                query TEXT NOT NULL,
                response TEXT NOT NULL,
                intent VARCHAR(100),
                language VARCHAR(10) DEFAULT 'en',
                is_edited BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('✅ chat_history table checked');

        // Drop and recreate order_pipeline for UUID.
        // NOTE: No FK on order_id because orders.order_id is INTEGER and pipeline.order_id is UUID.
        // Sequelize handles this with constraints:false on the association.
        await sequelize.query(`DROP TABLE IF EXISTS order_pipeline CASCADE;`);
        await sequelize.query(`
            CREATE TABLE order_pipeline (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                order_id UUID,
                stage TEXT,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('✅ order_pipeline recreated with UUID (no FK — prevents INTEGER/UUID type mismatch)');

        // Diagnostic: verify employees table structure
        const empCols = await sequelize.query(
            `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'employees' ORDER BY ordinal_position;`,
            { type: sequelize.QueryTypes.SELECT }
        );
        console.log('✅ employees columns:', empCols.map(c => c.column_name).join(', '));

        // Diagnostic: test using actual PK (employee_id)
        const empSample = await sequelize.query(
            `SELECT employee_id, first_name, status FROM employees LIMIT 5`,
            { type: sequelize.QueryTypes.SELECT }
        );
        console.log(`✅ employees sample: ${empSample.length} row(s) found`);

        // Diagnostic: verify orders PK
        const orderCols = await sequelize.query(
            `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders' ORDER BY ordinal_position;`,
            { type: sequelize.QueryTypes.SELECT }
        );
        console.log('✅ orders columns:', orderCols.map(c => c.column_name).join(', '));

        console.log('\n✅ Full stabilization structural pass completed successfully.');
    } catch (err) {
        console.error('❌ Error during schema sync:', err.message);
        console.error(err);
    } finally {
        process.exit();
    }
}

fixDB();
