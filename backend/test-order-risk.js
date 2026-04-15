const axios = require('axios');

async function testOrderRisk() {
    try {
        console.log('Sending Create Order request...');
        const payload = {
            customer_name: "Sarah Jenkins",
            customer_email: "sarah.j@example.test",
            customer_phone: "5559992222",
            shipping_address: {
                street: "123 Arctic Boulevard",
                city: "Anchorage",
                state: "Alaska",
                zip: "99501",
                country: "USA"
            },
            items: [
                {
                    sku: "TEST-ITEM-1",
                    name: "Winter Gear",
                    quantity: 1,
                    unitPrice: 150,
                    total: 150
                }
            ],
            // Sending raw payload for autonomous execution endpoint
            customer: {
                name: "Sarah Jenkins",
                email: "sarah.j@example.test",
                phone: "5559992222"
            }
        };

        const res = await axios.post('http://localhost:5002/api/orders', payload);
        console.log('Order created successfully:', res.data.data.order_id || res.data.data.order_number);
        const orderId = res.data.data.order_id || res.data.data.id;
        
        console.log('\nWaiting 5 seconds for background tasks...');
        await new Promise(r => setTimeout(r, 5000));
        
        console.log('Fetching Order Risks via API...');
        const riskRes = await axios.get('http://localhost:5002/api/risks/orders');
        const risks = riskRes.data.data;
        
        const myRisks = risks.filter(r => r.order_id === orderId);
        console.log(`Found ${myRisks.length} risks for this order.` );
        
        myRisks.forEach(r => {
            console.log(`- Type: ${r.risk_type}`);
            console.log(`- Level: ${r.risk_level}`);
            console.log(`- Score: ${r.risk_score}`);
            console.log(`- Reason: ${r.reason}`);
        });

        if (myRisks.length > 0 && myRisks[0].risk_level === 'Critical' || myRisks[0].risk_level === 'High') {
            console.log('\nSUCCESS! Risk was generated with appropriate high/critical level for Alaska.');
        } else {
            console.log('\nWARNING: Risk generation might have failed or score was lower than expected.');
        }

    } catch (e) {
        console.error('Test Failed:', e.response?.data || e.message);
    }
}

testOrderRisk();
