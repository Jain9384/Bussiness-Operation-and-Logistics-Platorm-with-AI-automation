try {
    console.log('Testing AuditLogger import...');
    const auditLogger = require('./src/services/auditLogger');
    console.log('AuditLogger imported successfully.');

    if (typeof auditLogger.logInventoryChange === 'function') {
        console.log('Method logInventoryChange exists.');
    } else {
        console.error('Method logInventoryChange missing!');
    }
} catch (error) {
    console.error('Import failed:', error);
}
