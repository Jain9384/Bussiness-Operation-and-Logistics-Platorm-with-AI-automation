const { Client } = require('pg');
const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'logistics_platform',
  password: 'postgres',
  port: 5432,
});

async function run() {
  try {
    await client.connect();
    const data = {};

    // 1. Inventory (Checking 'inventory' table as per model)
    const invCount = await client.query('SELECT COUNT(*) FROM inventory');
    const lowStock = await client.query('SELECT COUNT(*) FROM inventory WHERE current_stock <= reorder_threshold');
    const categories = await client.query('SELECT location, COUNT(*) as count FROM inventory GROUP BY location ORDER BY count DESC LIMIT 1');
    
    data.inventory = {
      total: invCount.rows[0].count,
      lowStock: lowStock.rows[0].count,
      topLocation: categories.rows[0]?.location || 'N/A'
    };

    // 2. Orders
    const ordersRes = await client.query('SELECT COUNT(*) FROM orders');
    const pendingOrdersRes = await client.query("SELECT COUNT(*) FROM orders WHERE status ILIKE 'pending' OR status ILIKE 'processing'");
    
    data.orders = {
      total: ordersRes.rows[0].count,
      pending: pendingOrdersRes.rows[0].count
    };

    // 3. Employees
    const employeesRes = await client.query('SELECT COUNT(*) FROM employees');
    const deptCountRes = await client.query('SELECT department, COUNT(*) as count FROM employees GROUP BY department ORDER BY count DESC LIMIT 1');

    data.employees = {
      total: employeesRes.rows[0].count,
      topDept: deptCountRes.rows[0]?.department || 'N/A'
    };

    // 4. Risk
    const risksRes = await client.query('SELECT COUNT(*) FROM risks');
    const highRisksRes = await client.query("SELECT COUNT(*) FROM risks WHERE risk_level ILIKE 'high' OR risk_level ILIKE 'critical'");
    const commonRiskRes = await client.query('SELECT risk_type, COUNT(*) as count FROM risks GROUP BY risk_type ORDER BY count DESC LIMIT 1');

    data.risk = {
      total: risksRes.rows[0].count,
      high: highRisksRes.rows[0].count,
      mostCommon: commonRiskRes.rows[0]?.risk_type || 'N/A'
    };

    console.log(JSON.stringify(data));
  } catch (err) {
    console.error('ERROR:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
