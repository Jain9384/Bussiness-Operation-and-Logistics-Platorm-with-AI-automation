const axios = require('axios');

async function checkApi() {
    try {
        console.log('Checking GET http://localhost:5000/api/cart ...');
        // We expect a 401 Unauthorized because we won't send a token, 
        // BUT we should NOT get a 404 Not Found.
        await axios.get('http://localhost:5000/api/cart');
    } catch (error) {
        if (error.response) {
            console.log(`Response Status: ${error.response.status}`);
            if (error.response.status === 404) {
                console.error('❌ FAIL: Endpoint returned 404 Not Found.');
            } else if (error.response.status === 401 || error.response.status === 403) {
                console.log('✅ SUCCESS: Endpoint found (returned 401/403 as expected for unauth).');
            } else {
                console.log(`⚠️ RECEIVED: ${error.response.status} (Might be okay if not 404)`);
            }
        } else {
            console.error('❌ Error connecting to server:', error.message);
        }
    }
}

checkApi();
