const { Supplier, PurchaseOrder, InventoryRequest, SupplierPayment, SupplierPerformance, sequelize } = require('./src/config/database');

async function seedSuppliers() {
    try {
        await sequelize.sync({ alter: true });
        console.log('Database synced.');

        // 1. Create Suppliers
        const suppliers = await Supplier.bulkCreate([
            { supplier_code: 'SUP-001', name: 'Global Logistics Corp', category: 'Transportation', rating: 4.8, status: 'active' },
            { supplier_code: 'SUP-002', name: 'Alpha Warehousing Solutions', category: 'Warehousing', rating: 4.5, status: 'active' },
            { supplier_code: 'SUP-003', name: 'Prime Manufacturing Inc', category: 'Raw Materials', rating: 4.2, status: 'active' },
            { supplier_code: 'SUP-004', name: 'Express Freight Services', category: 'Courier', rating: 4.9, status: 'active' }
        ], { ignoreDuplicates: true });

        const sIds = suppliers.map(s => s.supplier_id);

        // 2. Create Purchase Orders
        await PurchaseOrder.bulkCreate([
            { po_number: 'PO-2026-001', supplier_id: sIds[0], status: 'new', amount: 450000, asset_category: 'Fleet Expansion', deadline: new Date('2026-04-15') },
            { po_number: 'PO-2026-002', supplier_id: sIds[1], status: 'accepted', amount: 125000, asset_category: 'Storage Racks', deadline: new Date('2026-03-25') },
            { po_number: 'PO-2026-003', supplier_id: sIds[2], status: 'completed', amount: 890000, asset_category: 'Industrial Components', deadline: new Date('2026-02-10') },
            { po_number: 'PO-2026-004', supplier_id: sIds[3], status: 'new', amount: 32000, asset_category: 'Maintenance Gear', deadline: new Date('2026-03-12') }
        ], { ignoreDuplicates: true });

        // 3. Create Inventory Requests
        await InventoryRequest.bulkCreate([
            { supplier_id: sIds[2], product_name: 'Engine Gears', quantity: 500, priority: 'High', deadline: new Date('2026-03-10'), status: 'pending' },
            { supplier_id: sIds[2], product_name: 'Hydraulic Fluid', quantity: 1200, priority: 'Medium', deadline: new Date('2026-03-20'), status: 'pending' },
            { supplier_id: sIds[0], product_name: 'Tires (Set of 4)', quantity: 40, priority: 'High', deadline: new Date('2026-03-05'), status: 'pending' }
        ], { ignoreDuplicates: true });

        // 4. Create Supplier Payments
        await SupplierPayment.bulkCreate([
            { invoice_id: 'INV-S-001', supplier_id: sIds[0], amount: 245000, status: 'pending', due_date: new Date('2026-03-15') },
            { invoice_id: 'INV-S-002', supplier_id: sIds[1], amount: 56000, status: 'settled', due_date: new Date('2026-02-28'), paid_at: new Date() },
            { invoice_id: 'INV-S-003', supplier_id: sIds[2], amount: 789000, status: 'pending', due_date: new Date('2026-03-10') }
        ], { ignoreDuplicates: true });

        // 5. Create Supplier Performance
        await SupplierPerformance.bulkCreate([
            { supplier_id: sIds[0], on_time_delivery_rate: 0.98, quality_rating: 4.9, cost_competitiveness: 0.85, reliability_score: 95.0, average_lead_time_days: 3, risk_category: 'Low' },
            { supplier_id: sIds[1], on_time_delivery_rate: 0.92, quality_rating: 4.6, cost_competitiveness: 0.78, reliability_score: 88.5, average_lead_time_days: 5, risk_category: 'Low' },
            { supplier_id: sIds[2], on_time_delivery_rate: 0.85, quality_rating: 4.2, cost_competitiveness: 0.92, reliability_score: 82.0, average_lead_time_days: 12, risk_category: 'Medium' }
        ], { ignoreDuplicates: true });

        console.log('Supplier data seeded successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
}

seedSuppliers();
