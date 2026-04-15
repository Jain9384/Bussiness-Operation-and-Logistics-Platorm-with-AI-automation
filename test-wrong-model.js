const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: './backend/.env' });

async function testWrongModel() {
    const apiKey = process.env.gemini_apikey;
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = 'this-is-a-fake-model-123';

    try {
        console.log(`Testing with fake model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hi");
        console.log('Response:', result.response.text());
    } catch (error) {
        console.log('ERROR_TYPE:', error.constructor.name);
        console.log('ERROR_MESSAGE:', error.message);
    }
}

testWrongModel();
