const { models } = require('./src/config/database');
for (let name in models) {
  if (['DeliveryRisk', 'Logistics', 'Tracking', 'Shipment', 'OrderRiskAssessment'].includes(name)) {
    console.log(`${name}: ${models[name].tableName}`);
  }
}
process.exit(0);
