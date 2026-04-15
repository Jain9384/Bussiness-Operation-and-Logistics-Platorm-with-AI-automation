const auditLogger = require('./src/services/auditLogger');
const { sequelize } = require('./src/config/database');

async function testAuditLogger() {
    await sequelize.authenticate();
    console.log('Testing AuditLogger...');
    try {
        await auditLogger.logInventoryChange('restock', 2, { before: {}, after: {} }, 1, {});
        // Added delay so background async log can complete before closing pool
        await new Promise(resolve => setTimeout(resolve, 2000));
        console.log('Success!');
    } catch (e) {
        console.error('AuditLogger error:', e);
    } finally {
        await sequelize.close();
    }
}
testAuditLogger();
