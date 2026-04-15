const { sequelize } = require('./src/config/database');
const fs = require('fs');

async function main() {
  try {
    await sequelize.authenticate();
    
    // Count
    const [count] = await sequelize.query("SELECT COUNT(*) as cnt FROM inventory");
    console.log('Total inventory count:', count[0].cnt);
    
    // Sample latest 5
    const [rows] = await sequelize.query("SELECT inventory_id, product_name, category, current_stock, sku FROM inventory ORDER BY inventory_id DESC LIMIT 10");
    console.log('\nLatest 10 items:');
    rows.forEach(r => console.log(`  #${r.inventory_id}: ${r.product_name} (${r.category}) - Stock: ${r.current_stock} - SKU: ${r.sku}`));
    
  } catch (e) {
    console.error(e.message);
  } finally {
    await sequelize.close();
  }
}
main();
