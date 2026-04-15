const { Order, Shipment, Sequelize } = require('./src/models');
const { Op } = require('sequelize');

async function testRanges() {
    try {
        console.log('--- DIAGNOSTIC START ---');
        
        async function getCountForRange(rangeName) {
            const now = new Date();
            const start = new Date();
            
            switch (rangeName) {
                case 'today':
                    start.setHours(0, 0, 0, 0);
                    break;
                case 'week':
                    start.setDate(now.getDate() - 7);
                    break;
                case 'month':
                    start.setDate(1);
                    start.setHours(0, 0, 0, 0);
                    break;
            }
            
            const filter = { [Op.gte]: start };
            const count = await Order.count({ where: { created_at: filter } });
            const revenue = await Order.sum('total_amount', { where: { created_at: filter } });
            
            return { rangeName, start, count, revenue: revenue || 0 };
        }

        const total = await Order.count();
        console.log('Total Orders in DB:', total);

        const ranges = ['today', 'week', 'month'];
        for (const r of ranges) {
            const result = await getCountForRange(r);
            console.log(`Range: ${r.toUpperCase()}`);
            console.log(`  Start Date: ${result.start.toISOString()}`);
            console.log(`  Count: ${result.count}`);
            console.log(`  Revenue: ${result.revenue}`);
        }

        console.log('--- DIAGNOSTIC END ---');
        process.exit(0);
    } catch (err) {
        console.error('DIAGNOSTIC FAILED:', err);
        process.exit(1);
    }
}

testRanges();
