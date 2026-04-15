const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.gemini_apikey);
        // The SDK doesn't have a direct listModels, but we can try a simple generation or use a fetch if needed.
        // Actually, let's just try 'gemini-1.5-flash' vs 'gemini-pro'.
        console.log("Testing gemini-1.5-flash...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hi");
        console.log("gemini-1.5-flash working:", result.response.text());
    } catch (e) {
        console.error("gemini-1.5-flash failed:", e.message);
        
        try {
            console.log("\nTesting gemini-pro...");
            const genAI = new GoogleGenerativeAI(process.env.gemini_apikey);
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result = await model.generateContent("Hi");
            console.log("gemini-pro working:", result.response.text());
        } catch (e2) {
            console.error("gemini-pro failed:", e2.message);
        }
    }
}

listModels();
