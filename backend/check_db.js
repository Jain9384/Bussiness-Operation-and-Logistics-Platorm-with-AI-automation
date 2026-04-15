const { models } = require('./src/config/database');
const { InventoryAsset, Order, Risk, Employee, Shipment, AuditLog } = models;

async function checkCounts() {
    try {
        const counts = {
            inventory: await InventoryAsset.count(),
            orders: await Order.count(),
            risks: await Risk.count(),
            employees: await Employee.count(),
            shipments: await Shipment.count(),
            audit_logs: await AuditLog.count()
        };
        console.log('=== DATABASE COUNTS ===');
        console.log(JSON.stringify(counts, null, 2));
        process.exit(0);
    } catch (err) {
        console.error('Error fetching counts:', err.message);
        process.exit(1);
    }
}

checkCounts();
