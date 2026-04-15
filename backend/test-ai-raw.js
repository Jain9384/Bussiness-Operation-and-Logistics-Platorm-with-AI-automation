require('dotenv').config();
const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const { sequelize } = require('./src/config/database');

async function testAI() {
    try {
        await sequelize.authenticate();
        console.log('--- TESTING AI RAW DATA (inventory_assets) ---');
        
        const query = "List all products in inventory assets";
        console.log('Query:', query);
        
        const response = await enterpriseCopilot.processQuery(query);
        console.log('\n--- AI RESPONSE ---\n');
        console.log(response);
        console.log('\n--- END RESPONSE ---');
        
        if (response.includes('🔍 Insight:') && response.includes('📦 Inventory:') && !response.includes('#1')) {
            console.log('\nSUCCESS: AI returned raw data without grouping!');
        } else {
            console.log('\nFAILURE: AI output format mismatch.');
        }

    } catch (err) {
        console.error('AI Test failed:', err);
    } finally {
        await sequelize.close();
    }
}

testAI();
