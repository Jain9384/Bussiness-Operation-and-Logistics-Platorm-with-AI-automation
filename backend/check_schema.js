const { sequelize } = require('./src/models');

async function checkSchema() {
    try {
        const [results] = await sequelize.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'chat_history'
        `);
        console.log('Columns in chat_history:');
        results.forEach(col => {
            console.log(`${col.column_name}: ${col.data_type}`);
        });
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkSchema();
