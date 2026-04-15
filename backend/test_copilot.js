// test_copilot.js
require('dotenv').config();
const copilot = require('./src/services/enterpriseCopilot');

async function run() {
    try {
        console.log("Testing Material Estimation Inquiry...");
        const response = await copilot.processQuery("How much material is needed for a 2000 sqft construction?");
        console.log("\n--- AI RESPONSE ---\n");
        console.log(response);
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
