const axios = require('axios');

async function testOrder() {
    const payload = {
        customer_name: "Jane Doe",
        customer_email: "jane@test.com",
        customer_phone: "1234567890",
        street_address: "123 Main St",
        city: "Metropolis",
        order_status: "CONFIRMED",
        customer: {
            name: "Jane Doe",
            phone: "1234567890",
            email: "jane@test.com",
            emailVerified: true,
            verificationCode: "123456"
        },
        shipping: {
            street: "123 Main St",
            city: "Metropolis"
        },
        items: [{
            sku: "CONST-060",
            name: "Construction Adhesive",
            quantity: 1,
            unitPrice: 280,
            total: 280
        }],
        manifestValue: 330.4,
        tax_amount: 50.4,
        gst_percentage: 18,
        subtotal: 280,
        status: 'confirmed'
    };

    try {
        const res = await axios.post('http://localhost:5002/api/orders/create', payload, {
            headers: {
                // frontend normally does this via axios interceptor, if we need a token we'll see 401
                Authorization: "Bearer test_token"
            }
        });
        console.log("Success:", res.data);
    } catch (err) {
        if (err.response) {
            console.error("HTTP Error:", err.response.status);
            console.error("Response Data:", JSON.stringify(err.response.data, null, 2));
        } else {
            console.error("Error:", err.message);
        }
    }
}

testOrder();
