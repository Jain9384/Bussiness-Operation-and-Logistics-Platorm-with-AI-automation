require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testAI() {
    const key = process.env.GEMINI_API_KEY;
    console.log('Using Key:', key ? 'FOUND' : 'MISSING');
    if (!key) return;

    const genAI = new GoogleGenerativeAI(key);
    const models = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-2.0-flash'];

    for (const name of models) {
        process.stdout.write(`Testing model ${name}... `);
        try {
            const model = genAI.getGenerativeModel({ model: name });
            const result = await model.generateContent({ 
                contents: [{ role: 'user', parts: [{ text: 'ping' }] }], 
                generationConfig: { maxOutputTokens: 5 } 
            });
            console.log('SUCCESS: ' + result.response.text());
            return;
        } catch (err) {
            console.log('FAILED: ' + err.message);
        }
    }
}

testAI();
