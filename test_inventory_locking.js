
const axios = require('axios');

async function testConcurrentOrders() {
    const API_URL = 'http://localhost:5002/api';
    
    // 1. Get an inventory item with some stock
    console.log('Fetching inventory...');
    const invRes = await axios.get(`${API_URL}/inventory`);
    const products = invRes.data.data;
    const testProduct = products.find(p => p.available_quantity > 0) || products[0];
    
    if (!testProduct) {
        console.error('No products found to test.');
        return;
    }

    console.log(`Testing with product: ${testProduct.product_name} (SKU: ${testProduct.sku})`);
    console.log(`Initial Available Stock: ${testProduct.available_quantity}`);

    const orderPayload = {
        items: [
            {
                sku: testProduct.sku,
                name: testProduct.product_name,
                quantity: testProduct.available_quantity, // Order the FULL amount
                unitPrice: testProduct.price || 100,
                total: (testProduct.available_quantity) * (testProduct.price || 100)
            }
        ],
        customer_email: 'test@securin.io',
        customer_name: 'Verification Bot',
        order_status: 'CONFIRMED'
    };

    const AUTH_TOKEN = 'Bearer YOUR_TOKEN_HERE'; // I'll need to grab a token or skip auth for the test
    
    // Attempting to bypass auth by using a system-level test or just providing a placeholder if the server allows
    const config = {
        headers: {
            'Authorization': AUTH_TOKEN,
            'Content-Type': 'application/json'
        }
    };

    console.log('\n--- LAUNCHING CONCURRENT ORDERS ---');
    console.log('Sending 3 simultaneous orders for the FULL available amount...');

    // Send 3 requests simultaneously
    const requests = [
        axios.post(`${API_URL}/orders/create`, orderPayload, config).catch(e => e.response),
        axios.post(`${API_URL}/orders/create`, orderPayload, config).catch(e => e.response),
        axios.post(`${API_URL}/orders/create`, orderPayload, config).catch(e => e.response)
    ];

    const results = await Promise.all(requests);

    let successCount = 0;
    let failCount = 0;

    results.forEach((res, i) => {
        if (res.status === 200 || res.status === 201) {
            console.log(`Order ${i+1}: SUCCESS`);
            successCount++;
        } else {
            console.log(`Order ${i+1}: FAILED (Status: ${res.status})`);
            console.log(`Message: ${res.data?.message}`);
            failCount++;
        }
    });

    console.log('\n--- RESULTS ---');
    console.log(`Success: ${successCount}`);
    console.log(`Failures: ${failCount}`);

    if (successCount === 1) {
        console.log('\n✅ VERIFICATION PASSED: Only one order succeeded, preventing overselling.');
    } else if (successCount > 1) {
        console.log('\n❌ VERIFICATION FAILED: Multiple orders succeeded. OVERSELLING DETECTED!');
    } else {
        console.log('\n⚠️ VERIFICATION INCONCLUSIVE: No orders succeeded.');
    }
}

testConcurrentOrders().catch(console.error);
