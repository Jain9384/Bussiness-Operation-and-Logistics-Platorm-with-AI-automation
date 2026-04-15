const { sequelize } = require('../models');
const path = require('path');
const fs = require('fs');

async function seedShipments() {
  try {
    console.log('--- Initializing Shipment Schema (Self-Healing) ---');
    const sqlPath = path.join(__dirname, '../database/shipment_setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await sequelize.query(sql);

    console.log('--- Seeding Shipments (Chennai Area) via Raw SQL ---');
    
    const shipments = [
      ['ORD-1001', 'Adyar, Chennai, Tamil Nadu 600020', 13.0033, 80.2550, 75, 'HIGH', 'Delayed'],
      ['ORD-1002', 'T. Nagar, Chennai, Tamil Nadu 600017', 13.0418, 80.2341, 40, 'MEDIUM', 'In Transit'],
      ['ORD-1003', 'Annanagar, Chennai, Tamil Nadu 600040', 13.0850, 80.2101, 15, 'LOW', 'On Time'],
      ['ORD-1004', 'Velachery, Chennai, Tamil Nadu 600042', 12.9784, 80.2185, 120, 'HIGH', 'Review Required'],
      ['ORD-1005', 'Guindy, Chennai, Tamil Nadu 600032', 13.0067, 80.2206, 35, 'MEDIUM', 'In Transit'],
      ['ORD-1006', 'Mylapore, Chennai, Tamil Nadu 600004', 13.0333, 80.2667, 10, 'LOW', 'Dispatched']
    ];

    for (const [order_id, address, lat, lng, delay, risk, status] of shipments) {
      await sequelize.query(`
        INSERT INTO shipments (order_id, address, latitude, longitude, delay_minutes, risk_level, status)
        VALUES (:order_id, :address, :lat, :lng, :delay, :risk, :status)
      `, {
        replacements: { order_id, address, lat, lng, delay, risk, status }
      });
    }

    console.log('✅ Seeding completed successfully.');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    process.exit();
  }
}

seedShipments();
