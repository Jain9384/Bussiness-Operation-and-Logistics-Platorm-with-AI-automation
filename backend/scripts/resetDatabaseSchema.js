/**
 * Reset Main Database Schema
 * Recreates the core tables (users, employees, orders, events, etc.)
 */

const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');

async function resetDatabase() {
    try {
        console.log('🔧 Resetting database schema...\n');

        // Read the schema SQL file
        const schemaPath = path.join(__dirname, '..', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

        console.log('📋 Executing schema.sql...');
        await sequelize.query(schemaSql);

        console.log('✅ Database schema recreated successfully!\n');

        // Verify tables
        const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

        console.log('📊 Tables in database:');
        tables.forEach(t => console.log(`  - ${t.table_name}`));
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting database:', error.message);
        console.error('\nFull error:', error);
        process.exit(1);
    }
}

resetDatabase();
