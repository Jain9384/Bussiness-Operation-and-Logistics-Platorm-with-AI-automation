const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const database = require('./src/config/database');

async function debugAIQuery() {
    try {
        await database.initialize({ alter: false });
        console.log('Testing query: "Show low-stock inventory items"');
        
        // Mock session and user if needed
        const result = await enterpriseCopilot.processQuery('Show low-stock inventory items', {
            userId: 'test-user',
            sessionID: 'test-session'
        });
        
        console.log('RESULT:', result);
    } catch (err) {
        console.error('CRITICAL ERROR IN SCRIPT:', err);
    } finally {
        process.exit();
    }
}

debugAIQuery();
