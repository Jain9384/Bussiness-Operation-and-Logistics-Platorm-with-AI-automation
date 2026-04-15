const axios = require('axios');
require('dotenv').config();

async function listModels() {
    const geminiKey = process.env.gemini_apikey;
    if (!geminiKey) {
        console.error("No API key");
        return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`;

    try {
        const response = await axios.get(url);
        const models = response.data.models;
        console.log("AVAILABLE MODELS:");
        models.forEach(m => {
            console.log(`- ${m.name}`);
        });
    } catch (err) {
        if (err.response) {
            console.error(`API ERROR: ${err.response.status}`, JSON.stringify(err.response.data));
        } else {
            console.error(`NETWORK ERROR:`, err.message);
        }
    }
}

listModels();
