const rag = require('./src/services/ragDataAccess');

async function testRag() {
    try {
        console.log("Fetching Full RAG Context...");
        const result = await rag.fetchMultiModule("status update");
        console.log(`Success! Fetched ${result.count} data points from ${result.source}`);
        console.log("Inventory:", result.data.inventory?.summary);
        console.log("Employees:", result.data.employees?.summary);
        console.log("Orders:", result.data.orders?.summary);
        console.log("Risks:", result.data.risks?.summary);
    } catch (e) {
        console.error("Failed:", e.message);
    }
    process.exit(0);
}

testRag();
