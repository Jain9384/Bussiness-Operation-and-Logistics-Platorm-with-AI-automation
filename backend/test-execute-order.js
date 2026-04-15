const axios = require('axios');

async function testOrderPipeline() {
    try {
        console.log("1. Sending verification code to test@example.com...");
        const sendRes = await axios.post('http://localhost:5001/api/orders/send-verification', {
            email: 'test@example.com'
        });

        const code = sendRes.data.code;
        console.log(`Response Code Received: ${code}`);

        console.log("\n2. Executing Order with Authorization Code...");

        // Mocking the required payload
        const payload = {
            customer: {
                name: "Test User",
                email: "test@example.com",
                emailVerified: true,
                verificationCode: code
            },
            shipping: {
                street: "123 Main St",
                city: "NYC"
            },
            // Wait, I need an actual SKU to deduct inventory. 'AGI-CHIP-001' or similar?
            // "CHIP-NV1-001" is what user requested.
            items: [
                {
                    sku: "CHIP-NV1-001",
                    name: "Automated Test Item",
                    quantity: 4,
                    unitPrice: 450,
                    total: 1800
                }
            ],
            manifestValue: 1800,
            status: "confirmed"
        };

        // Need to authenticate since /api/orders/create runs `authenticate` middleware
        // But wait... does the frontend use a token? 
        // Oh right, `authenticate` middleware checks Authorization: Bearer <token>.
        // Let's print out if it gets 401 Unauthorized.

        try {
            const createRes = await axios.post('http://localhost:5001/api/orders/create', payload);
            console.log("\nSuccess! Order Executed:", createRes.data);
        } catch (authErr) {
            console.log("Create Order failed:", authErr.response ? authErr.response.data : authErr.message);
        }
    } catch (e) {
        console.error("Error:", e.response ? e.response.data : e.message);
    }
}
testOrderPipeline().then(() => process.exit(0));
