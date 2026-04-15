require('dotenv').config();
const enterpriseCopilot = require('./src/services/enterpriseCopilot');
const database = require('./src/config/database');

async function checkIntent(query) {
    console.log(`\n--- Testing Query: "${query}" ---`);
    const result = await enterpriseCopilot.processQuery(query);
    console.log(result);
}

async function runTests() {
    try {
        await database.initialize({ alter: false });
        console.log("Database initialized.");

        // Wait for AI access validation if needed
        await enterpriseCopilot.validateAIAccess();

        const queries = [
            "Show low-stock inventory items",
            "What are recent order delays?",
            "Predict sales for next month",
            "Show supplier performance report"
        ];

        for (const q of queries) {
            await checkIntent(q);
        }

        process.exit(0);
    } catch (err) {
        console.error("Test Fail:", err);
        process.exit(1);
    }
}

runTests();
