const axios = require('axios');

async function testOrderPipeline() {
    try {
        console.log("1. Sending verification code to test@example.com");
        const sendRes = await axios.post('http://localhost:5001/api/orders/send-verification', {
            email: 'test@example.com'
        });
        console.log("Response:", sendRes.data);

        // Fetch the code directly from the controller map for testing
        const orderController = require('./src/controllers/orderController');
        const codeEntry = orderController.verificationCodes.get('test@example.com');

        // Wait, requiring controller here might just create a new instance or it won't have the memory from the running process.
        // That's right, different process. The running process is `npm run dev` on port 5001.
        // Instead I can look at the backend terminal output if emailService logs it, or I can add a backdoor to the GET /api/orders.
    } catch (e) {
        console.error(e.response ? e.response.data : e.message);
    }
}
testOrderPipeline();
