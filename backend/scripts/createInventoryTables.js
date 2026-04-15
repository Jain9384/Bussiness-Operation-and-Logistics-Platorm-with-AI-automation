// Script to create inventory tables and insert sample data
const { sequelize } = require('../src/config/database');
const Inventory = require('../src/models/Inventory');
const StockMovement = require('../src/models/StockMovement');

async function createInventoryTables() {
    try {
        console.log('Creating inventory tables...');

        // Sync models (create tables)
        await Inventory.sync({ force: false });
        await StockMovement.sync({ force: false });

        console.log('✅ Inventory tables created successfully');

        // Insert sample data
        console.log('Inserting sample data...');

        const sampleData = [
            {
                product_name: 'wheat',
                sku: '002',
                location: 'kuwait',
                min_stock: 550,
                current_stock: 354,
                unit: 'kg',
                status: 'Low Stock'
            },
            {
                product_name: 'rice',
                sku: '001',
                location: 'usa',
                min_stock: 100,
                current_stock: 352,
                unit: 'kg',
                status: 'In Stock'
            },
            {
                product_name: 'corn',
                sku: '003',
                location: 'canada',
                min_stock: 200,
                current_stock: 450,
                unit: 'kg',
                status: 'In Stock'
            },
            {
                product_name: 'barley',
                sku: '004',
                location: 'australia',
                min_stock: 150,
                current_stock: 80,
                unit: 'kg',
                status: 'Low Stock'
            },
            {
                product_name: 'oats',
                sku: '005',
                location: 'uk',
                min_stock: 100,
                current_stock: 0,
                unit: 'kg',
                status: 'Out of Stock'
            }
        ];

        for (const item of sampleData) {
            await Inventory.findOrCreate({
                where: { sku: item.sku },
                defaults: item
            });
        }

        console.log('✅ Sample data inserted successfully');

        // Display summary
        const totalItems = await Inventory.count();
        const lowStockItems = await Inventory.count({
            where: sequelize.literal('"current_stock" < "reorder_threshold"')
        });

        console.log('\n📊 Inventory Summary:');
        console.log(`Total Items: ${totalItems}`);
        console.log(`Low Stock Items: ${lowStockItems}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating inventory tables:', error);
        process.exit(1);
    }
}

createInventoryTables();
