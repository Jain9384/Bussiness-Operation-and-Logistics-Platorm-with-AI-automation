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

    // 1. Inventory
    const productsRes = await client.query('SELECT COUNT(*) FROM products');
    const lowStockRes = await client.query('SELECT COUNT(*) FROM inventories WHERE current_stock <= low_stock_threshold');
    const topCategoryRes = await client.query('SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC LIMIT 1');
    
    data.inventory = {
      total: productsRes.rows[0].count,
      lowStock: lowStockRes.rows[0].count,
      topCategory: topCategoryRes.rows[0]?.category || 'N/A'
    };

    // 2. Orders
    const ordersRes = await client.query('SELECT COUNT(*) FROM orders');
    const pendingOrdersRes = await client.query("SELECT COUNT(*) FROM orders WHERE status IN ('pending', 'processing')");
    const recentOrderRes = await client.query('SELECT order_number FROM orders ORDER BY created_at DESC LIMIT 1');

    data.orders = {
      total: ordersRes.rows[0].count,
      pending: pendingOrdersRes.rows[0].count,
      latest: recentOrderRes.rows[0]?.order_number || 'N/A'
    };

    // 3. Employees
    const employeesRes = await client.query('SELECT COUNT(*) FROM employees');
    const activeEmployeesRes = await client.query('SELECT COUNT(*) FROM employees WHERE is_active = true');
    const deptCountRes = await client.query('SELECT department, COUNT(*) as count FROM employees GROUP BY department ORDER BY count DESC LIMIT 1');

    data.employees = {
      total: employeesRes.rows[0].count,
      active: activeEmployeesRes.rows[0].count,
      topDept: deptCountRes.rows[0]?.department || 'N/A'
    };

    // 4. Risk
    const risksRes = await client.query('SELECT COUNT(*) FROM risks');
    const highRisksRes = await client.query("SELECT COUNT(*) FROM risks WHERE severity IN ('high', 'critical')");
    const commonRiskRes = await client.query('SELECT risk_type, COUNT(*) as count FROM risks GROUP BY risk_type ORDER BY count DESC LIMIT 1');

    data.risk = {
      total: risksRes.rows[0].count,
      high: highRisksRes.rows[0].count,
      mostCommon: commonRiskRes.rows[0]?.risk_type || 'N/A'
    };

    console.log(JSON.stringify(data));
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
