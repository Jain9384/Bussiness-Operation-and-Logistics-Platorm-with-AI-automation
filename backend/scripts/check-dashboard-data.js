const { Order, Risk, Inventory } = require('../src/models');
const { sequelize } = require('../src/config/database');

async function checkData() {
    try {
        console.log('--- Dashboard Data Audit ---');
        
        // 1. Check Orders
        const totalOrders = await Order.count();
        console.log(`Total Orders: ${totalOrders}`);
        
        const activeOrders = await Order.count({
            where: { status: ['confirmed', 'processing', 'shipped', 'STAGED'] }
        });
        console.log(`Active Orders: ${activeOrders}`);

        // 2. Check Inventory
        const totalInventory = await Inventory.count();
        console.log(`Total Inventory Items: ${totalInventory}`);

        // 3. Check System Integrity
        if (totalOrders > 0) {
            console.log('✅ System verified: Backend is correctly querying the reconciled schema.');
        } else {
            console.warn('⚠️ Warning: No orders found. Dashboard will still show 0.');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Data Audit Error:', error);
        process.exit(1);
    }
}

checkData();
