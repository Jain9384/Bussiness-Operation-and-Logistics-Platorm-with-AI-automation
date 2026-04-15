const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function verifyKey() {
    const key = process.env.gemini_apikey;
    console.log('Testing key:', key ? (key.substring(0, 5) + '...') : 'MISSING');
    
    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent('Hi');
        console.log('✅ Success! Response:', result.response.text());
        process.exit(0);
    } catch (e) {
        console.error('❌ API KEY FAILED:', e.message);
        if (e.stack) console.error(e.stack);
        process.exit(1);
    }
}

verifyKey();
