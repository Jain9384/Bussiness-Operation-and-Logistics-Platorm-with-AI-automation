const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function diagnoseAPI() {
    console.log('--- Diagnosing Logistics API ---');
    
    // 1. Check health
    try {
        console.log('Testing /health...');
        const health = await axios.get('http://localhost:5001/health');
        console.log('✅ Health status:', health.data.status);
    } catch (e) {
        console.log('❌ Health check failed:', e.message);
    }

    // 2. Check base dashboard summary (existing route)
    try {
        console.log('Testing /api/dashboard/summary...');
        const summary = await axios.get(`${API_URL}/dashboard/summary`);
        console.log('✅ Summary route exists');
    } catch (e) {
        console.log('❌ Summary route failed:', e.message);
    }

    // 3. Test the NEW sales route
    const ranges = ['week'];
    for (const range of ranges) {
        try {
            console.log(`Testing NEW route: /api/dashboard/sales?range=${range}...`);
            const url = `${API_URL}/dashboard/sales?range=${range}`;
            console.log(`Full URL: ${url}`);
            const response = await axios.get(url);
            
            if (response.data.success) {
                console.log(`✅ SUCCESS: Sales route found!`);
                console.log(`   - Data:`, JSON.stringify(response.data.data).substring(0, 100) + '...');
            } else {
                console.log(`❌ FAILED: API returned success: false`);
            }
        } catch (error) {
            console.error(`❌ ERROR: ${error.message}`);
            if (error.response) {
                console.error(`   Status Code: ${error.response.status}`);
                console.error(`   Status Text: ${error.response.statusText}`);
                console.error(`   Original Path in response:`, error.response.data.path);
            }
        }
    }
    console.log('-----------------------------------');
}

diagnoseAPI();
