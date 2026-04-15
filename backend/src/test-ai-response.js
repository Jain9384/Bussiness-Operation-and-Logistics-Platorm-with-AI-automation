
const aiInsightsService = require('./services/aiInsightsService');
const { sequelize } = require('./config/database');

async function test() {
    try {
        await sequelize.authenticate();
        console.log("DB Authenticated (Skipping Sync).");

        console.log("\n--- TEST 1: SALES FORECAST ---");
        try {
            const sales = await aiInsightsService.querySystem("What is the sales forecast?");
            console.log(JSON.stringify(sales, null, 2));
        } catch (e) {
            console.log("Sales Forecast Failed:", e.message);
        }

        console.log("\n--- TEST 2: RISK ANALYSIS ---");
        try {
            const risk = await aiInsightsService.querySystem("Show me risk analysis");
            console.log(JSON.stringify(risk, null, 2));
        } catch (e) {
            console.log("Risk Analysis Failed:", e.message);
        }

        console.log("\n--- TEST 3: UNKNOWN INTENT ---");
        try {
            const unknown = await aiInsightsService.querySystem("Tell me a joke");
            console.log(JSON.stringify(unknown, null, 2));
        } catch (e) {
            console.log("Unknown Intent Failed:", e.message);
        }

        process.exit(0);
    } catch (error) {
        console.error("Global Test Setup Failed:", error);
        process.exit(1);
    }
}

test();
