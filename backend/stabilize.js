const { sequelize, models } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function stabilize() {
    try {
        console.log('--- ENTERPRISE STABILIZATION START ---');
        
        // 1. Force Sync (Nuclear Option)
        console.log('Synchronizing all models (FORCE: TRUE)...');
        await sequelize.sync({ force: true });
        console.log('✅ Schema standardized on UUID.');

        // 2. Seed Admin User
        console.log('Seeding Admin User...');
        const salt = await bcrypt.genSalt(10);
        const adminHash = await bcrypt.hash('admin123', salt);
        
        const admin = await models.User.create({
            email: 'admin@example.com',
            password_hash: adminHash,
            full_name: 'System Admin',
            role: 'main-admin',
            is_active: true
        });

        // 3. Seed Inventory (Low Stock)
        console.log('Seeding Inventory Assets...');
        await models.InventoryAsset.create({
            asset_name: 'Standard Cement',
            sku: 'CMT-001',
            current_stock: 4, 
            critical_threshold: 10,
            unit_price: 15.50,
            status: 'Active'
        });

        // 4. Seed Orders & Risk Assessments
        console.log('Seeding Delayed Orders...');
        const order1 = await models.Order.create({
            order_id: 'ORD-1001',
            customer_name: 'Global Logistics',
            total_amount: 5000.00,
            status: 'Pending',
            expected_delivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
        });

        await models.OrderRiskAssessment.create({
            order_id: order1.id,
            overall_score: 0.85,
            risk_factors: { logistics: 'High', weather: 'Medium' },
            recommendation: 'Urgent Expedite'
        });

        // 5. Seed Supplier Performance
        console.log('Seeding Supplier Performance...');
        const supplier1 = await models.Supplier.create({
            supplier_code: 'SUP-001',
            name: 'Elite Materials',
            category: 'Raw Materials'
        });

        await models.SupplierPerformance.create({
            supplier_id: supplier1.id,
            supplier_name: 'Elite Materials',
            reliability_score: 0.92,
            quality_score: 0.95,
            avg_lead_time: 3.2
        });

        console.log('--- STABILIZATION COMPLETE ---');
        console.log('Current Login: admin@example.com / admin123');
        process.exit(0);
    } catch (error) {
        console.error('--- STABILIZATION FAILED ---');
        console.error(error);
        process.exit(1);
    }
}

stabilize();
