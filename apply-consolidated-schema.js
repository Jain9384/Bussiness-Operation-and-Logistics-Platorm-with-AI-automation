const fs = require('fs');
const path = require('path');
const { sequelize } = require('./backend/src/config/database');

async function applySchema() {
    try {
        console.log('Reading consolidate_schema.sql...');
        const sql = fs.readFileSync(path.join(__dirname, 'backend', 'consolidate_schema.sql'), 'utf8');
        
        console.log('Applying consolidated schema to PostgreSQL...');
        // Split by semicolon to run statements (simplistic, but psql-like)
        // However, Sequelize.query can run the whole block if dialect supports it.
        await sequelize.query(sql);
        
        console.log('✅ Final Enterprise Schema applied successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error applying schema:', error.message);
        process.exit(1);
    }
}

applySchema();
