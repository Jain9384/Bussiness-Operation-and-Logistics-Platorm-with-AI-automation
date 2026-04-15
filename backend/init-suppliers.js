const { Supplier, PurchaseOrder, InventoryRequest, SupplierPayment, SupplierPerformance, sequelize } = require('./src/config/database');

async function syncNewTables() {
    try {
        // Drop existing table to fix schema mismatch
        await sequelize.query('DROP TABLE IF EXISTS supplier_performance CASCADE;');
        console.log('Dropped supplier_performance table.');

        // Only sync the new models
        await Supplier.sync();
        await PurchaseOrder.sync();
        await InventoryRequest.sync();
        await SupplierPayment.sync();
        await SupplierPerformance.sync();

        console.log('New supplier tables created/synced.');

        // Seed data
        const suppliers = await Supplier.bulkCreate([
            { supplier_code: 'SUP-001', name: 'Global Logistics Corp', category: 'Transportation', rating: 4.8, status: 'active' },
            { supplier_code: 'SUP-002', name: 'Alpha Warehousing Solutions', category: 'Warehousing', rating: 4.5, status: 'active' },
            { supplier_code: 'SUP-003', name: 'Prime Manufacturing Inc', category: 'Raw Materials', rating: 4.2, status: 'active' },
            { supplier_code: 'SUP-004', name: 'Express Freight Services', category: 'Courier', rating: 4.9, status: 'active' }
        ], { ignoreDuplicates: true });

        // Re-fetch to get IDs
        const dbSuppliers = await Supplier.findAll();
        const sIds = dbSuppliers.map(s => s.supplier_id);
        const sNames = dbSuppliers.map(s => s.name);

        await PurchaseOrder.bulkCreate([
            { po_number: 'PO-2026-001', supplier_id: sIds[0], status: 'new', amount: 450000, asset_category: 'Fleet Expansion', deadline: new Date('2026-04-15') },
            { po_number: 'PO-2026-002', supplier_id: sIds[1], status: 'accepted', amount: 125000, asset_category: 'Storage Racks', deadline: new Date('2026-03-25') },
            { po_number: 'PO-2026-003', supplier_id: sIds[2], status: 'completed', amount: 890000, asset_category: 'Industrial Components', deadline: new Date('2026-02-10') },
            { po_number: 'PO-2026-004', supplier_id: sIds[3], status: 'new', amount: 32000, asset_category: 'Maintenance Gear', deadline: new Date('2026-03-12') }
        ], { ignoreDuplicates: true });

        await InventoryRequest.bulkCreate([
            { supplier_id: sIds[2], product_name: 'Engine Gears', quantity: 500, priority: 'High', deadline: new Date('2026-03-10'), status: 'pending' },
            { supplier_id: sIds[2], product_name: 'Hydraulic Fluid', quantity: 1200, priority: 'Medium', deadline: new Date('2026-03-20'), status: 'pending' },
            { supplier_id: sIds[0], product_name: 'Tires (Set of 4)', quantity: 40, priority: 'High', deadline: new Date('2026-03-05'), status: 'pending' }
        ], { ignoreDuplicates: true });

        await SupplierPayment.bulkCreate([
            { invoice_id: 'INV-S-001', supplier_id: sIds[0], amount: 245000, status: 'pending', due_date: new Date('2026-03-15') },
            { invoice_id: 'INV-S-002', supplier_id: sIds[1], amount: 56000, status: 'settled', due_date: new Date('2026-02-28'), paid_at: new Date() },
            { invoice_id: 'INV-S-003', supplier_id: sIds[2], amount: 789000, status: 'pending', due_date: new Date('2026-03-10') }
        ], { ignoreDuplicates: true });

        await SupplierPerformance.bulkCreate([
            { supplier_id: sIds[0], supplier_name: sNames[0], total_orders: 50, on_time_deliveries: 48, quality_score: 4.9, avg_lead_time: 3, risk_category: 'low' },
            { supplier_id: sIds[1], supplier_name: sNames[1], total_orders: 40, on_time_deliveries: 36, quality_score: 4.6, avg_lead_time: 5, risk_category: 'low' },
            { supplier_id: sIds[2], supplier_name: sNames[2], total_orders: 30, on_time_deliveries: 25, quality_score: 4.2, avg_lead_time: 12, risk_category: 'medium' }
        ], { ignoreDuplicates: true });

        console.log('Seeding complete.');
        process.exit(0);
    } catch (err) {
        console.error('Migration/Seeding failed:', err);
        process.exit(1);
    }
}

syncNewTables();
