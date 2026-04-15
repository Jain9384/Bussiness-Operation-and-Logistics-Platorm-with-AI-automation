const axios = require('axios');
require('dotenv').config();

async function listAllModelsV1() {
    const key = process.env.gemini_apikey;
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${key}`;
    
    try {
        const response = await axios.get(url);
        console.log("Available Models (v1):");
        response.data.models.forEach(m => {
            console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`);
        });
    } catch (e) {
        console.error("Failed to list models (v1):", e.response?.data || e.message);
    }
}

listAllModelsV1();
