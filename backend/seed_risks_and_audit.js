const { sequelize, models } = require('./src/config/database');

async function seed() {
  await sequelize.authenticate();
  const { Risk, AuditLog, Order } = models;
  
  const order = await Order.findOne();
  const orderId = order ? order.order_id : null;

  try {
    await Risk.create({
      risk_type: 'Supply Chain',
      risk_level: 'High',
      reason: 'Potential delay in raw material delivery due to port congestion.',
      source: 'AI Assessment',
      status: 'active',
      mitigation_plan: 'Reroute to alternative suppliers in the Midwest.',
      probability: 65.5,
      risk_score: 80.0,
      order_id: orderId,
      resolved_at: null,
      created_at: new Date(),
      updated_at: new Date()
    });

    await Risk.create({
      risk_type: 'Operational',
      risk_level: 'Medium',
      reason: 'Warehouse capacity reaching 90% leading to efficiency drops.',
      source: 'System Monitor',
      status: 'active',
      mitigation_plan: 'Authorize overtime for weekend outbound processing.',
      probability: 85.0,
      risk_score: 40.0,
      resolved_at: null,
      created_at: new Date(),
      updated_at: new Date()
    });

    await AuditLog.create({
      user_id: 1, // System
      action: 'Risk Detected',
      entity_type: 'Risk',
      entity_id: 'R-001',
      changes: { current: 'High Severity Risk Identified' },
      ip_address: '127.0.0.1',
      status: 'success',
      timestamp: new Date()
    });
    
    await AuditLog.create({
      user_id: 1, // System
      action: 'System Boot',
      entity_type: 'System',
      entity_id: 'SYS-001',
      changes: { current: 'System initialized successfully' },
      ip_address: '127.0.0.1',
      status: 'success',
      timestamp: new Date()
    });

    console.log('Seeded Risks and Audit Logs successfully!');
  } catch (err) {
    console.error('Error seeding:', err);
  }
}

seed().then(() => process.exit(0));
