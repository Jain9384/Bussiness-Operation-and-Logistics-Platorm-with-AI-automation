const axios = require('axios');

async function test() {
    try {
        const listRes = await axios.get('http://localhost:5002/api/orders');
        if (!listRes.data.data.length) {
             console.log("No orders found");
             return;
        }
        const orderId = listRes.data.data[0].id;
        
        console.log(`Fetching Order ID: ${orderId}`);
        const orderRes = await axios.get(`http://localhost:5002/api/orders/${orderId}`);
        
        console.log(JSON.stringify(orderRes.data, null, 2));
    } catch (err) {
        console.error('API Error:', err.message);
    }
}
test();
