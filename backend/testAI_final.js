const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const { sequelize } = require('./src/models');

async function testAI() {
    try {
        console.log('--- Testing Enterprise AI Engine ---');
        
        // Mock query that triggers system overview (and thus fetchAnalytics/fetchOrders)
        const query = "What is the overall system status?";
        console.log(`Query: "${query}"`);
        
        const response = await enterpriseCopilot.processQuery(query, {
            userId: '55c8aebc-87c2-4dc7-95c5-6ac1354b8a8c', // admin@example.com from previous checks
            sessionId: 'test-session-123'
        });
        
        console.log('\nAI Response:');
        console.log(response);
        
        if (response.includes('Answer:') && response.includes('Confidence:')) {
            console.log('\n✅ AI Response format verified.');
        } else {
            console.log('\n❌ AI Response format invalid.');
        }

        process.exit(0);
    } catch (e) {
        console.error('\n❌ AI Engine Test Failed:', e);
        process.exit(1);
    }
}

testAI();
