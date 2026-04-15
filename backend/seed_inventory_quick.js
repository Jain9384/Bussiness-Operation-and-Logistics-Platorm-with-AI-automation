const { sequelize } = require('./src/config/database');
const Inventory = require('./src/models/Inventory');

const sampleProducts = [
    {
        product_name: 'High-Performance Laptop',
        sku: 'LAP-001',
        location: 'A1-01',
        min_stock: 10,
        current_stock: 50,
        price: 1200.00,
        cost: 800.00,
        status: 'In Stock',
        category: 'Electronics'
    },
    {
        product_name: 'Ergonomic Desk Chair',
        sku: 'FUR-001',
        location: 'B2-05',
        min_stock: 5,
        current_stock: 20,
        price: 350.00,
        cost: 150.00,
        status: 'In Stock',
        category: 'Furniture'
    },
    {
        product_name: '27-inch 4K Monitor',
        sku: 'MON-001',
        location: 'A1-02',
        min_stock: 8,
        current_stock: 30,
        price: 450.00,
        cost: 250.00,
        status: 'In Stock',
        category: 'Electronics'
    },
    {
        product_name: 'Wireless Mechanical Keyboard',
        sku: 'ACC-001',
        location: 'A2-03',
        min_stock: 15,
        current_stock: 100,
        price: 120.00,
        cost: 60.00,
        status: 'In Stock',
        category: 'Accessories'
    },
    {
        product_name: 'USB-C Docking Station',
        sku: 'ACC-002',
        location: 'A2-04',
        min_stock: 10,
        current_stock: 45,
        price: 180.00,
        cost: 90.00,
        status: 'In Stock',
        category: 'Accessories'
    }
];

async function seedInventory() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        await sequelize.sync(); // Ensure tables exist

        for (const product of sampleProducts) {
            // Check if exists
            const exists = await Inventory.findOne({ where: { sku: product.sku } });
            if (!exists) {
                await Inventory.create(product);
                console.log(`Created: ${product.product_name}`);
            } else {
                console.log(`Skipped (Exists): ${product.product_name}`);
            }
        }

        console.log('Seeding complete!');
    } catch (error) {
        console.error('Error seeding inventory:', error);
    } finally {
        await sequelize.close();
    }
}

seedInventory();
