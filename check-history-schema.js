const { sequelize } = require('./backend/src/config/database');

async function checkTable() {
    try {
        const [results] = await sequelize.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'inventory_history';
        `);
        console.log('Columns in inventory_history:');
        results.forEach(col => {
            console.log(`- ${col.column_name} (${col.data_type})`);
        });
        process.exit(0);
    } catch (error) {
        console.error('Error checking table:', error);
        process.exit(1);
    }
}

checkTable();
