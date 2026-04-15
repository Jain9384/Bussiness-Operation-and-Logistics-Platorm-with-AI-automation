const enterpriseCopilot = require('./src/services/enterpriseCopilot');

async function testFallback() {
    console.log('--- TESTING AI FALLBACK (LOW STOCK) ---');
    
    // Simulate invalid API key by temporarily clearing it or forcing an error
    // Our new logic in enterpriseCopilot uses a try-catch around generateAIResponse 
    // and calls generateMockResponse on catch.
    
    const query = "low stock items?";
    console.log('Query:', query);
    
    try {
        const response = await enterpriseCopilot.processQuery(query);
        console.log('Final AI Response:\n', response);
        
        if (response.includes('⚠️ Low Stock Items:') && response.includes('OPC Cement')) {
            console.log('✅ Success! Fallback generated correct construction data.');
        } else {
            console.log('❌ Failure! Fallback did not return expected data.');
        }
    } catch (e) {
        console.error('❌ CRITICAL ERROR:', e.message);
    }
}

testFallback();
