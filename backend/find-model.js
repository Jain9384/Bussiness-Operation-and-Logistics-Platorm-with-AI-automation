const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function findWorkingModel() {
    const genAI = new GoogleGenerativeAI(process.env.gemini_apikey);
    const models = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-1.5-pro',
        'gemini-2.0-flash-exp',
        'gemini-2.0-flash',
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite'
    ];

    for (const m of models) {
        try {
            console.log(`Testing model: ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hello, respond with ONE word.");
            console.log(`✅ ${m} works: ${result.response.text().trim()}`);
            process.exit(0); // Exit on first working model
        } catch (e) {
            console.error(`❌ ${m} failed: ${e.message.split('\n')[0]}`);
        }
    }
}

findWorkingModel();
