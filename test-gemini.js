const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: './backend/.env' });

async function testGemini() {
    const apiKey = process.env.gemini_apikey;
    if (!apiKey) {
        console.error('API Key missing in .env');
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = 'gemini-1.5-flash'; // Known stable model

    try {
        console.log(`Testing with model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, are you working?");
        console.log('Response:', result.response.text());
        console.log('SUCCESS: API and model are working.');
    } catch (error) {
        console.error('FAILURE:', error.message);
    }

    const suspectModel = 'gemini-2.5-flash-lite';
    try {
        console.log(`\nTesting with suspect model: ${suspectModel}...`);
        const model = genAI.getGenerativeModel({ model: suspectModel });
        const result = await model.generateContent("Hello?");
        console.log('Response:', result.response.text());
        console.log('SUCCESS: Suspect model is working.');
    } catch (error) {
        console.error('FAILURE with suspect model:', error.message);
    }
}

testGemini();
