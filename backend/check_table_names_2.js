const { models } = require('./src/config/database');
const targets = ['DeliveryRisk', 'Logistics', 'Tracking', 'Shipment', 'OrderRiskAssessment', 'OrderItem', 'OrderPipeline', 'Order'];
for (let name of targets) {
  if (models[name]) {
    console.log(`${name}: ${models[name].tableName}`);
  } else {
    console.log(`${name}: NOT FOUND`);
  }
}
process.exit(0);
