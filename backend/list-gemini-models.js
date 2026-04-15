const axios = require('axios');
require('dotenv').config();

async function listAllModels() {
    const key = process.env.gemini_apikey;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    
    try {
        const response = await axios.get(url);
        console.log("Available Models:");
        response.data.models.forEach(m => {
            console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`);
        });
    } catch (e) {
        console.error("Failed to list models:", e.response?.data || e.message);
    }
}

listAllModels();
