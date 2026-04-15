require('dotenv').config();

const ragDataAccess = require('./src/services/ragDataAccess');

async function directTest() {
    console.log('=== TESTING DATA ACCESS LAYER DIRECTLY ===\n');

    console.log('--- detectDelays() ---');
    try {
        const r = await ragDataAccess.detectDelays();
        console.log(r.success ? '✅ OK count:' + r.count : '❌ FAILED: ' + r.error);
    } catch (e) { console.error('EXCEPTION:', e.message); }

    console.log('\n--- predictSales() ---');
    try {
        const r = await ragDataAccess.predictSales();
        console.log(r.success ? '✅ OK' : '❌ FAILED: ' + r.error);
    } catch (e) { console.error('EXCEPTION:', e.message); }

    console.log('\n--- getSupplierPerformance() ---');
    try {
        const r = await ragDataAccess.getSupplierPerformance();
        console.log(r.success ? '✅ OK count:' + r.count : '❌ FAILED: ' + r.error);
    } catch (e) { console.error('EXCEPTION:', e.message); }

    console.log('\n--- getUnifiedRisk() ---');
    try {
        const r = await ragDataAccess.getUnifiedRisk();
        console.log(r.success ? '✅ OK count:' + r.count : '❌ FAILED: ' + r.error);
    } catch (e) { console.error('EXCEPTION:', e.message); }

    console.log('\n--- getInventoryStatus() ---');
    try {
        const r = await ragDataAccess.getInventoryStatus({ lowStockOnly: true });
        console.log(r.success ? '✅ OK count:' + r.count : '❌ FAILED: ' + r.error);
    } catch (e) { console.error('EXCEPTION:', e.message); }

    process.exit(0);
}

directTest();
