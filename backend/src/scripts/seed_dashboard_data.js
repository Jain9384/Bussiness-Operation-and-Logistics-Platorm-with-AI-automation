const { sequelize } = require('../config/database');

async function seed() {
  try {
    console.log('Seeding analytical dashboard data (Robust Version)...');

    // Helper to run query and log
    const runQuery = async (name, sql) => {
      try {
        await sequelize.query(sql);
        console.log(`✅ ${name} seeded.`);
      } catch (e) {
        console.error(`❌ ${name} failed:`, e.original ? e.original.message : e.message);
      }
    };

    // 1. Geo Risks
    await runQuery('Geo Risks', `
      INSERT INTO geo_risks (region, lat, lng, risk_score, risk_type) VALUES
      ('Mumbai Port', 18.9438, 72.8387, 85, 'Congestion'),
      ('Delhi Hub', 28.6139, 77.2090, 65, 'Operational Delay'),
      ('Chennai Logistics', 13.0827, 80.2707, 45, 'Weather Risk'),
      ('Bangalore Warehouse', 12.9716, 77.5946, 30, 'Low Stock');
    `);

    // 2. Login Events
    await runQuery('Login Events', `
      INSERT INTO login_events (user_id, ip_address, device, success, session_duration) VALUES
      ('admin_01', '192.168.1.1', 'Macintosh', true, 3600),
      ('manager_02', '192.168.1.45', 'Windows', true, 1800),
      ('vendor_03', '45.12.3.4', 'Android', false, 0),
      ('user_123', '123.45.67.89', 'iPhone', true, 4500);
    `);

    // 3. Sales
    await runQuery('Sales', `
      INSERT INTO sales (amount, product_category, created_at) VALUES
      (12000.50, 'Electronics', NOW()),
      (8500.00, 'Industrial Equip', NOW() - INTERVAL '1 day'),
      (15000.75, 'Furniture', NOW() - INTERVAL '2 days'),
      (9000.25, 'Electronics', NOW() - INTERVAL '3 days'),
      (22000.00, 'Steel Bulks', NOW() - INTERVAL '4 days');
    `);

    // 4. Module Engagement
    await runQuery('Module Engagement', `
      INSERT INTO module_events (module_id, module_name, user_id, action, duration_ms) VALUES
      ('mod_01', 'Logistics Ops', 'admin_01', 'VIEW', 300000),
      ('mod_02', 'Inventory Management', 'manager_02', 'UPDATE', 600000),
      ('mod_03', 'Risk Prediction', 'admin_01', 'CONFIGURE', 120000);
    `);

    // 5. Logistics Delays
    await runQuery('Logistics Delays', `
      INSERT INTO logistics_delays (route_id, origin, destination, lat, lng, intensity, delay_minutes, delay_reason) VALUES
      ('RT_101', 'Mumbai', 'Pune', 18.5204, 73.8567, 85, 120, 'Heavy Rain'),
      ('RT_202', 'Delhi', 'Jaipur', 26.9124, 75.7873, 45, 45, 'Truck Breakdown'),
      ('RT_303', 'Bangalore', 'Hyderabad', 17.3850, 78.4867, 180, 180, 'Strike at Checkpost');
    `);

    // 6. Activity Log
    await runQuery('Activity Log', `
      INSERT INTO activity_log (event_type) VALUES
      ('SYSTEM_BOOT'), ('USER_LOGIN'), ('DATA_EXPORT'), ('ALARM_TRIGGER');
    `);

    // 7. Bottlenecks
    await runQuery('Bottlenecks', `
      INSERT INTO bottlenecks (process_id, process_name, queue_depth, avg_wait_ms, severity) VALUES
      ('PR_ACK', 'Order Acknowledgment', 45, 1200, 'High'),
      ('PR_SHIP', 'Shipment Allocation', 12, 450, 'Medium'),
      ('PR_PICK', 'Warehouse Picking', 30, 800, 'Critical');
    `);

    // 8. Inventory
    await runQuery('Inventory', `
      INSERT INTO inventory (product_id, product_name, stock_level, reorder_point, warehouse_id) VALUES
      ('P_001', 'Steel Beams', 150, 400, 'WH_NORTH'),
      ('P_002', 'Control Panels', 85, 100, 'WH_SOUTH'),
      ('P_003', 'Hydraulic Pumps', 12, 10, 'WH_EAST');
    `);

    // 9. Risk Alerts
    await runQuery('Risk Alerts', `
      INSERT INTO risk_alerts (alert_id, alert_type, severity, entity_id, entity_type, message) VALUES
      ('AL_001', 'SUPPLY_CHAIN', 'Critical', 'SHIP_99', 'Shipment', 'Potential 4-hour delay in Route RT_303'),
      ('AL_002', 'INVENTORY', 'High', 'P_001', 'Product', 'Stock below critical threshold for WH_NORTH');
    `);

    console.log('✅ Analytical seeding completed.');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seed();
