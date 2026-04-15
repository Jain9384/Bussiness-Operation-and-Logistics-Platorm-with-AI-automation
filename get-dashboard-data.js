require('dotenv').config({ path: './backend/.env' });
const pool = require('./backend/src/config/dbPool');

async function getDashboardData() {
    try {
        // 1. Drivers (from Logistics/Warehouse)
        const drivers = await pool.query("SELECT employee_code, first_name, last_name, department, status FROM employees WHERE department IN ('Logistics', 'Warehouse')");
        console.log('--- Drivers ---');
        console.table(drivers.rows);

        // 2. Active Orders
        const activeOrders = await pool.query("SELECT order_id, status, location FROM orders WHERE status NOT IN ('delivered', 'cancelled') LIMIT 10");
        console.log('--- Active Orders ---');
        console.table(activeOrders.rows);

        // 3. Risks
        const activeRisks = await pool.query("SELECT * FROM risks WHERE status = 'active' LIMIT 10");
        console.log('--- Active Risks ---');
        console.table(activeRisks.rows);

        // 4. Shipments
        const activeShipments = await pool.query("SELECT * FROM shipments LIMIT 10");
        console.log('--- Shipments ---');
        console.table(activeShipments.rows);

    } catch (error) {
        console.error('Error fetching dashboard data:', error.message);
    } finally {
        await pool.end();
    }
}

getDashboardData();
