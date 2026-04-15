require('dotenv').config();
const axios = require('axios');

async function testGemini() {
    const key = process.env.GEMINI_API_KEY;
    console.log('GEMINI_API_KEY present:', !!key);
    console.log('Key prefix:', key ? key.substring(0, 15) + '...' : 'MISSING');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
    
    try {
        const response = await axios.post(url, {
            contents: [{ parts: [{ text: 'Say hello in 1 sentence.' }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 100 }
        }, { timeout: 15000 });

        const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        console.log('\n✅ Gemini API is WORKING');
        console.log('Response:', text);
    } catch (e) {
        console.error('\n❌ Gemini API FAILED');
        console.error('Status:', e.response?.status);
        console.error('Error:', e.response?.data?.error || e.message);
    }
    process.exit(0);
}

testGemini();
