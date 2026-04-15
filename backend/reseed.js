const { sequelize, models } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function seed() {
    try {
        console.log('--- Starting Database Reseed ---');

        // 1. Seed Admin User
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

        // 2. Seed Inventory
        console.log('Seeding Inventory Assets...');
        const cement = await models.InventoryAsset.create({
            asset_name: 'Cement (Standard)',
            sku: 'CMT-001',
            current_stock: 5, // Below threshold
            critical_threshold: 10,
            unit_price: 15.50,
            status: 'Active'
        });

        // 3. Seed Orders & Risk Assessments
        console.log('Seeding Orders & Risk Assessments...');
        const order1 = await models.Order.create({
            order_id: 'ORD-1001',
            customer_name: 'South Logistics Co',
            total_amount: 5000.00,
            status: 'Pending',
            expected_delivery: new Date(Date.now() - 24 * 60 * 60 * 1000) // Yesterday (Delayed)
        });

        await models.OrderRiskAssessment.create({
            order_id: order1.id,
            overall_score: 0.85,
            risk_factors: { weather: 'High', logistics: 'Medium' },
            recommendation: 'Prioritize alternate route',
            suggested_action: 'RE-ROUTE'
        });

        // 4. Seed Supplier Performance
        console.log('Seeding Supplier Performance...');
        const supplier1 = await models.Supplier.create({
          supplier_code: 'SUP-001',
          name: 'Global Cement Ltd',
          category: 'Materials'
        });

        await models.SupplierPerformance.create({
            supplier_id: supplier1.id,
            supplier_name: 'Global Cement Ltd',
            reliability_score: 0.92,
            quality_score: 0.95,
            avg_lead_time: 2.5
        });

        console.log('--- Reseed Completed Successfully ---');
        console.log('Login: admin@example.com / admin123');
        process.exit(0);
    } catch (error) {
        console.error('--- Reseed FAILED ---');
        console.error(error.message);
        process.exit(1);
    }
}

seed();
