const fs = require('fs');
try {
    console.log('--- Debug Started ---');
    const { Risk, sequelize } = require('./src/config/database');
    console.log('Database loaded.');
    const riskDetectionService = require('./src/services/riskDetectionService');
    console.log('Service loaded.');
    console.log('--- Debug Finished Success ---');
} catch (err) {
    console.error('Debug Error:', err);
    fs.writeFileSync('debug_error.log', err.stack);
}
