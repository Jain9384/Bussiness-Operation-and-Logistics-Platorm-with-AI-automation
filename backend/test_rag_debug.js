require('dotenv').config();
const ragPipeline = require('./src/services/ragPipeline');
const aiLogger = require('./src/utils/aiLogger');

async function testDebug() {
    console.log('Starting RAG Pipeline Debug Test...');
    const query = 'Show low stock products';
    
    try {
        const result = await ragPipeline.execute(query, {
            language: 'en'
        });
        
        console.log('Result Success:', result.success);
        if (!result.success) {
            console.log('Error Message:', result.error);
        } else {
            console.log('Response:', result.response.answer);
        }
    } catch (e) {
        console.error('CRITICAL FAILURE:', e);
    }
}

testDebug();
