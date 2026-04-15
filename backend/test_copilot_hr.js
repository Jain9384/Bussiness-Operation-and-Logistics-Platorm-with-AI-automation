require('dotenv').config();
const copilot = require('./src/services/enterpriseCopilot');

async function run() {
    try {
        console.log("Testing Enterprise HR Inquiry...");
        const response = await copilot.processQuery("Show employee report");
        console.log("\n--- AI RESPONSE ---\n");
        console.log(response);

        console.log("\nTesting Enterprise HR Insights...");
        const response2 = await copilot.processQuery("Who has the highest salary?");
        console.log("\n--- AI RESPONSE 2 ---\n");
        console.log(response2);
        
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
