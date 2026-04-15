const { sequelize } = require('./backend/src/config/database');

async function auditSchema() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('prediction_feedback');
        const columns = Object.keys(tableInfo);

        console.log('--- SCHEMA AUDIT FOR prediction_feedback ---');
        columns.forEach(col => console.log(`[COL] ${col}`));

        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

auditSchema();
