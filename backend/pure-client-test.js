const axios = require('axios');

async function testOrderPipeline() {
    try {
        console.log("1. Sending verification code to test@example.com");
        const sendRes = await axios.post('http://localhost:5001/api/orders/send-verification', {
            email: 'test@example.com'
        });
        console.log("Response:", sendRes.data);
    } catch (e) {
        console.error("Error:", e.response ? e.response.data : e.message);
    }
}
testOrderPipeline().then(() => process.exit(0));
