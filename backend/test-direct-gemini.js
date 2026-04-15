require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testDirect() {
    try {
        const key = process.env.gemini_apikey;
        console.log('Using Key Length:', key.length);
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        
        console.log('Sending test prompt...');
        const result = await model.generateContent("Say hello");
        console.log('Response:', result.response.text());
        console.log('SUCCESS: API Key is valid!');
    } catch (err) {
        console.error('FAILED:', err.message);
        if (err.stack) console.error(err.stack);
    }
}

testDirect();
