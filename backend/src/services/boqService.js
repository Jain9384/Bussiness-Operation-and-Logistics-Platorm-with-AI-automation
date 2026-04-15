const pool = require('../config/dbPool');

async function generateBOQ(area, projectName) {
  // 1. Create Project
  const project = await pool.query(
    "INSERT INTO projects (project_name, area_sqft) VALUES ($1,$2) RETURNING id",
    [projectName, area]
  );

  const projectId = project.rows[0].id;

  // 2. Fetch data (Using inventory_assets instead of inventory)
  const materials = await pool.query("SELECT * FROM material_usage_master");
  const inventoryAssets = await pool.query("SELECT asset_name, current_stock as quantity, unit_price as price, unit FROM inventory_assets");

  let subtotal = 0;
  let result = [];

  for (let m of materials.rows) {
    const required = m.usage_per_sqft * area;

    // Fuzzy match: check if material_name is contained in asset_name
    const stock = inventoryAssets.rows.find(i => 
      i.asset_name.toLowerCase().includes(m.material_name.toLowerCase())
    );

    const available = stock ? parseFloat(stock.quantity) : 0;
    const price = stock ? parseFloat(stock.price) : 0;
    const total = required * price;

    subtotal += total;

    const status = available >= required ? "SUFFICIENT" : "SHORTAGE";

    // Save BOQ row
    await pool.query(
      `INSERT INTO boq 
      (project_id, material_name, required_qty, available_qty, unit, unit_price, total_cost, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [projectId, m.material_name, required, available, m.unit, price, total, status]
    );

    result.push({
      material: m.material_name,
      required: Math.round(required * 100) / 100,
      available,
      status,
      unit: m.unit,
      total_cost: Math.round(total * 100) / 100
    });
  }

  const tax = subtotal * 0.18;
  const grandTotal = subtotal + tax;

  await pool.query(
    "INSERT INTO boq_summary (project_id, subtotal, tax, grand_total) VALUES ($1,$2,$3,$4)",
    [projectId, subtotal, tax, grandTotal]
  );

  // Log the BOQ generation event
  // Assuming userId is 1 for now as it's not passed to the function
  await pool.query(
      'INSERT INTO audit_logs (user_id, action, entity_type, metadata, changes, timestamp) VALUES ($1, $2, $3, $4, $5, NOW())',
      [1, 'generate_boq', 'construction', JSON.stringify({ project: projectName, sqft: area }), JSON.stringify({})]
  );

  return { projectId, result, subtotal, tax, grandTotal };
}

module.exports = { generateBOQ };
