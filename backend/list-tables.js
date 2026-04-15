const db = require('./src/config/database');

async function listTables() {
    try {
        const results = await db.sequelize.query(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'",
            { type: db.sequelize.QueryTypes.SELECT }
        );
        console.log('Tables in transit_db:');
        results.forEach(r => console.log(`- ${r.table_name}`));
        process.exit(0);
    } catch (err) {
        console.error('Failed to list tables:', err.message);
        process.exit(1);
    }
}

listTables();
