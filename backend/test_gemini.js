const axios = require('axios');
require('dotenv').config();

async function test() {
    const modelsToTest = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash-lite', 'gemini-2.0-flash-001'];
    const geminiKey = process.env.gemini_apikey;

    if (!geminiKey) return;

    for (const model of modelsToTest) {
        console.log(`\nTesting model: ${model}`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;

        try {
            const response = await axios.post(url, {
                contents: [{ parts: [{ text: 'Hello, what is 2+2?' }] }],
                generationConfig: { maxOutputTokens: 10 }
            }, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10000
            });
            console.log(`SUCCESS for ${model}:`, response.data.candidates[0].content.parts[0].text);
            return;
        } catch (err) {
            if (err.response) {
                console.error(`API ERROR for ${model}: ${err.response.status} - ${err.response.data.error.message}`);
            } else {
                console.error(`NETWORK ERROR for ${model}:`, err.message);
            }
        }
    }
}

test();
