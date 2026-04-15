const axios = require('axios');

async function testCopilot() {
    try {
        console.log('Testing Sales Forecast prediction...');
        const salesRes = await axios.post('http://localhost:5000/api/ai/predictive-copilot', {
            message: "What are the predicted sales for next week?",
            context: {}
        });
        console.log('--- Sales Response ---');
        console.log(salesRes.data.response);
        console.log('----------------------\n');

        console.log('Testing Demand prediction...');
        const demandRes = await axios.post('http://localhost:5000/api/ai/predictive-copilot', {
            message: "Predict demand for Cement",
            context: {}
        });
        console.log('--- Demand Response ---');
        console.log(demandRes.data.response);
        console.log('----------------------');

    } catch (error) {
        console.error('Error testing copilot:', error.response ? error.response.data : error.message);
    }
}

testCopilot();
