require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function diagnose() {
    try {
        // Find all integer ID/foreign key columns in the database
        const [results] = await sequelize.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND (column_name = 'id' OR column_name LIKE '%_id') 
            AND data_type = 'integer'
            ORDER BY table_name, column_name;
        `);
        
        console.log('=== INTEGER ID COLUMNS IN DB ===');
        console.log(JSON.stringify(results, null, 2));
        process.exit(0);
    } catch (e) {
        console.error('Diagnostic failed:', e.message);
        process.exit(1);
    }
}

diagnose();
