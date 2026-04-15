const { sequelize, models } = require('./src/config/database');
const { Order } = models;

async function fixData() {
    try {
        await sequelize.authenticate();
        console.log('--- STARTING EMERGENCY DASHBOARD DATA RESTORATION ---');

        const order = await Order.findOne();
        if (!order) {
            console.error('No orders found to link shipments to.');
            process.exit(1);
        }

        // 1. CLEAR AND SEED SHIPMENTS
        console.log('1. Seeding Shipments...');
        await sequelize.query('DELETE FROM shipments');
        const shipmentData = [
            ['Chennai Depot', order.id, 'Bangalore Hub', 'In Transit', 'LOW', 0, 'Vellore'],
            ['Mumbai Port', order.id, 'Pune Distribution', 'DELAYED', 'HIGH', 3, 'Lonavala'],
            ['Delhi Main', order.id, 'Gurgaon Site', 'Delivered', 'LOW', 0, 'Gurgaon Site'],
            ['Kolkata Dock', order.id, 'Howrah Warehouse', 'Processing', 'LOW', 0, 'Kolkata Dock']
        ];

        for (const s of shipmentData) {
            await sequelize.query(`
                INSERT INTO shipments (origin, order_id, destination, status, risk_level, delay_days, current_location, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `, { replacements: s });
        }
        console.log('   ✅ Shipments Seeded.');

        // 2. SEED AUDIT LOGS
        console.log('2. Seeding Audit Logs...');
        await sequelize.query('DELETE FROM audit_logs');
        const auditData = [
            ['Inventory', 'STOCK_UPDATE', 'SUCCESS'],
            ['Orders', 'NEW_ORDER', 'SUCCESS'],
            ['Logistics', 'DISPATCH', 'SUCCESS'],
            ['Risk', 'MITIGATION', 'SUCCESS'],
            ['Inventory', 'THRESHOLD_ALERT', 'WARNING']
        ];

        for (const a of auditData) {
            await sequelize.query(`
                INSERT INTO audit_logs (id, module, event_type, status, metadata, created_at, updated_at)
                VALUES (gen_random_uuid(), ?, ?, ?, '{}', NOW(), NOW())
            `, { replacements: a });
        }
        console.log('   ✅ Audit Logs Seeded.');

        console.log('--- RESTORATION COMPLETE ---');
        process.exit(0);
    } catch (err) {
        console.error('RESTORATION FAILED:', err);
        process.exit(1);
    }
}

fixData();
