const { sequelize } = require('./backend/src/config/database');

async function listTables() {
    try {
        const [results] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public';
        `);
        console.log('Tables in database:', JSON.stringify(results.map(r => r.table_name), null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error listing tables:', error);
        process.exit(1);
    }
}

listTables();
