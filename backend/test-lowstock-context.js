const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const queryPlanner = require('./src/services/queryPlanner');

async function test() {
    console.log('--- TESTING LOW STOCK INTENT ---');
    const query = "low stock items?";
    const intent = enterpriseCopilot.detectIntent(query);
    console.log('Detected Intent:', intent);

    if (intent === 'low_stock_items') {
        const result = await queryPlanner.execute('low_stock_items');
        console.log('Planned Data Context:', JSON.stringify(result.data, null, 2));
    } else {
        console.log('❌ Intent detection failed specifically for low_stock_items');
    }
}

test();
