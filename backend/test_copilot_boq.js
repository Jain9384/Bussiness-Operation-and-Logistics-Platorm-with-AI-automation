// test_copilot_boq.js
require('dotenv').config();
const copilot = require('./src/services/enterpriseCopilot');

async function run() {
    try {
        console.log("Testing Enterprise BOQ Inquiry...");
        const response = await copilot.processQuery("BOQ for 2000 sqft building in Chennai with 2 floors");
        console.log("\n--- AI RESPONSE ---\n");
        console.log(response);
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
