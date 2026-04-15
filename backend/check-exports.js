const models = require('./src/models');
console.log('Available models:');
console.log(Object.keys(models));
if (models.AuditLog) {
    console.log('AuditLog is present!');
} else {
    console.log('AuditLog is MISSING!');
}
