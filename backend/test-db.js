require('dotenv').config();
const { sequelize, initialize } = require('./src/config/database');

(async () => {
    console.log('Testing DB connection...');
    try {
        await initialize();
        console.log('SUCCESS: DB Connected');
        process.exit(0);
    } catch (err) {
        console.error('FAILED: DB Error:', err);
        process.exit(1);
    }
})();
