require('dotenv').config();
const fs = require('fs');
const enterpriseCopilot = require('./src/services/enterpriseCopilot');

async function test() {
    try {
        console.log("🛡️ Running Startup Guard Validation...");
        await enterpriseCopilot.validateAIAccess();

        console.log("Testing Enterprise Copilot Risk Intent...");
        const intent = enterpriseCopilot.detectIntent("Analyze real-time risks for all active orders.");
        console.log("Detected Intent:", intent);

        const prompt = enterpriseCopilot.buildEnterprisePrompt(intent, { data: { test: "data" } }, null, 0.99, "SELECT * FROM orders");
        
        console.log("Testing AI Response via processQuery (Simulating Real User) ...");
        const response = await enterpriseCopilot.processQuery("Analyze real-time risks for all active orders.");
        
        fs.writeFileSync('test-out.txt', response);
        console.log("Wrote response to test-out.txt");
    } catch (err) {
        fs.writeFileSync('test-out.txt', "Global Error: " + err.message + "\n" + err.stack);
        console.error("Test execution failed:", err);
    }
}
test();
