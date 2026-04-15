// Quick test script to verify models are accessible
const models = require('./src/models');

console.log('Available models:', Object.keys(models));
console.log('Tracking model:', models.Tracking ? 'Found' : 'NOT FOUND');
console.log('Shipment model:', models.Shipment ? 'Found' : 'NOT FOUND');
console.log('OrderData model:', models.OrderData ? 'Found' : 'NOT FOUND');

if (models.Tracking) {
    models.Tracking.findAll({ limit: 1 })
        .then(data => {
            console.log('✅ Tracking query successful, records:', data.length);
            process.exit(0);
        })
        .catch(err => {
            console.error('❌ Tracking query failed:', err.message);
            process.exit(1);
        });
} else {
    console.error('❌ Tracking model not exported');
    process.exit(1);
}
