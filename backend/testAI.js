const axios = require('axios');

async function testQuery(query) {
    console.log(`\n--- Testing Query: "${query}" ---`);
    try {
        const response = await axios.post('http://localhost:5002/api/ai/rag/query', { query });
        console.log('Response Status:', response.status);
        console.log('AI Answer:\n', response.data.response);
        console.log('Metadata:', JSON.stringify(response.data.metadata, null, 2));
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

async function runTests() {
    await testQuery("Are any orders delayed?");
    await testQuery("Predict sales for next month");
    await testQuery("How are our suppliers performing?");
}

runTests();
