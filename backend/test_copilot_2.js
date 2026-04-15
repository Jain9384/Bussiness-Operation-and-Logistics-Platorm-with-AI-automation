// test_copilot_2.js
require('dotenv').config();
const copilot = require('./src/services/enterpriseCopilot');

async function run() {
    try {
        console.log("Testing Logistics Operations Inquiry...");
        const response = await copilot.processQuery("Show me the recent delayed orders and their risk assessment.");
        console.log("\n--- AI RESPONSE ---\n");
        console.log(response);
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
