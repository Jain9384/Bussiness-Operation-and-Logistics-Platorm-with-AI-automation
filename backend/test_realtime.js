const { io } = require("socket.io-client");
const axios = require("axios");

const socket = io("http://localhost:5002", { transports: ['websocket'] });

socket.on('connect', async () => {
    console.log('Connected to WebSocket!');
    
    // Listen for events
    socket.on('order_created', (data) => console.log('✅ Received order_created!', data.order_id));
    socket.on('order_updated', (data) => console.log('✅ Received order_updated!', data.order_id));
    socket.on('analytics_generic_update', () => console.log('✅ Received analytics update!'));

    // Trigger an order creation
    try {
        console.log('Posting new order...');
        const res = await axios.post('http://localhost:5002/api/orders/execute', {
            customer_name: "Test RealtimeUser",
            customer_email: "realtime@test.com",
            customer_phone: "555-0199",
            shipping_address: { street: "123 Beta Way", city: "Test City" },
            items: [
                { sku: "ADJUST-1", name: "Virtual Service", quantity: 1, unitPrice: 50.0, total: 50.0 }
            ],
            manifestValue: 50.0
        });
        console.log('Order created HTTP response:', res.status);
    } catch (err) {
        console.error('Fetch error:', err.message);
    }
    
    setTimeout(() => {
        console.log('Test complete. Closing...');
        process.exit(0);
    }, 3000);
});
