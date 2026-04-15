const { sequelize, Inventory } = require('../src/models');

const materials = [
  { sku: 'MAT-001', product_name: 'Cement OPC 53 Grade', category: 'Construction', current_stock: 500, unit: 'bags', price: 380, available_quantity: 500, reorder_threshold: 100 },
  { sku: 'MAT-002', product_name: 'TMT Steel Bars', category: 'Construction', current_stock: 10000, unit: 'kg', price: 65, available_quantity: 10000, reorder_threshold: 2000 },
  { sku: 'MAT-003', product_name: 'River Sand', category: 'Construction', current_stock: 20000, unit: 'cft', price: 45, available_quantity: 20000, reorder_threshold: 5000 },
  { sku: 'MAT-004', product_name: 'Bricks', category: 'Construction', current_stock: 50000, unit: 'pieces', price: 8, available_quantity: 50000, reorder_threshold: 10000 },
  { sku: 'MAT-005', product_name: 'Aggregate (20mm)', category: 'Construction', current_stock: 15000, unit: 'cft', price: 50, available_quantity: 15000, reorder_threshold: 3000 }
];

async function seed() {
    try {
        for (const item of materials) {
            const existing = await Inventory.findOne({ where: { sku: item.sku } });
            if (existing) {
                await existing.update(item);
            } else {
                await Inventory.create(item);
            }
        }
        console.log("Construction materials properly seeded into Inventory table.");
        process.exit(0);
    } catch (e) {
        console.error("Failed to seed materials:", e);
        process.exit(1);
    }
}

seed();
