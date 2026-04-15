const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const fs = require('fs');

async function testConstruction() {
    console.log('--- Testing Construction Intelligence Mode ---');
    const query = "Material required for 2000 sqft building";
    
    console.log(`Query: "${query}"`);
    try {
        const response = await enterpriseCopilot.processQuery(query);
        console.log('\nAI Response:');
        console.log(response);
        
        fs.writeFileSync('test-construction-out.txt', response);
        console.log('\nResponse saved to test-construction-out.txt');
    } catch (error) {
        console.error('Test Failed:', error);
    }
}

testConstruction();
