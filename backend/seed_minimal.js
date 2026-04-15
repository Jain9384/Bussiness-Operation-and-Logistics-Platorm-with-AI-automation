const { Client } = require('pg');

async function run() {
    const client = new Client({
        user: 'postgres',
        host: 'localhost',
        database: 'logistics_platform',
        password: 'postgres',
        port: 5432,
    });
    
    await client.connect();
    
    try {
        console.log('Inserting inventory...');
        await client.query(`
        INSERT INTO inventory_assets (asset_name, sku, category, depot, unit_price, current_stock, critical_threshold, status) VALUES
        ('Lithium Batteries X1', 'BAT-X1-001', 'Electronics', 'Warehouse Alpha', 120.50, 45, 10, 'Active'),
        ('Industrial Motors V2', 'MOT-V2-88', 'Heavy Machinery', 'Depot Bravo', 850.00, 5, 15, 'Active'),
        ('Steel Girders', 'STL-G-09', 'Construction', 'Warehouse Alpha', 45.00, 200, 50, 'Active'),
        ('Hydraulic Valves', 'HYD-V-44', 'Machinery Parts', 'Depot Gamma', 35.75, 12, 20, 'Active')
        ON CONFLICT (sku) DO NOTHING;
        `);

        console.log('Inserting customers...');
        await client.query(`
        INSERT INTO customers (customer_code, first_name, last_name, email, company_name) VALUES
        ('CUST-1001', 'Alice', 'Johnson', 'alice@acmecorp.com', 'Acme Corp'),
        ('CUST-1002', 'Bob', 'Smith', 'bob@globalshipping.com', 'Global Shipping')
        ON CONFLICT (customer_code) DO NOTHING;
        `);

        console.log('Inserting orders...');
        await client.query(`
        INSERT INTO orders (order_id, customer_name, status, total_amount) VALUES
        ('ORD-2026-001', 'Alice Johnson', 'Pending', 1500.00),
        ('ORD-2026-002', 'Bob Smith', 'Delivered', 8500.00),
        ('ORD-2026-003', 'Alice Johnson', 'In Transit', 450.00)
        ON CONFLICT (order_id) DO NOTHING;
        `);

        console.log('Inserting risks...');
        await client.query(`
        INSERT INTO risks (module, risk_type, risk_level, description, status) VALUES
        ('Inventory', 'Low Stock', 'High', 'Industrial Motors V2 is below critical threshold.', 'Active'),
        ('Logistics', 'Delivery Delay', 'Medium', 'ORD-2026-003 delayed due to weather.', 'Active')
        `);

        console.log('Inserting employees...');
        await client.query(`
        INSERT INTO employees (employee_id, name, role, department, status) VALUES
        ('EMP-001', 'Jane Doe', 'Logistics Manager', 'Operations', 'Active'),
        ('EMP-002', 'John Smith', 'Warehouse Technician', 'Inventory', 'Active')
        ON CONFLICT (employee_id) DO NOTHING;
        `);

        console.log('Successfully seeded platform data.');
    } catch (e) {
        console.error('Error seeding:', e);
    } finally {
        await client.end();
    }
}

run();
