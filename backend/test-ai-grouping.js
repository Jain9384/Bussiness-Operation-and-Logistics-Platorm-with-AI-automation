require('dotenv').config();
const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const { sequelize } = require('./src/config/database');

async function testAI() {
    try {
        await sequelize.authenticate();
        console.log('--- TESTING AI GROUPING ---');
        
        const query = "Show me the inventory summary with product categories and variants";
        console.log('Query:', query);
        
        const response = await enterpriseCopilot.processQuery(query);
        console.log('\n--- AI RESPONSE ---\n');
        console.log(response);
        console.log('\n--- END RESPONSE ---');
        
        if (response.includes('🔍 Insight:') && response.includes('📦 Inventory (Grouped):')) {
            console.log('\nSUCCESS: AI followed the new format!');
        } else {
            console.log('\nFAILURE: AI did not follow the exact format.');
        }

    } catch (err) {
        console.error('AI Test failed:', err);
    } finally {
        await sequelize.close();
    }
}

testAI();
