const io = require('socket.io-client');
const axios = require('axios');

const socket = io('http://localhost:5001', {
    transports: ['websocket'],
    upgrade: false
});

socket.on('connect', () => {
    console.log('Connected to websocket server!', socket.id);

    // Simulate order creation via REST API
    console.log('Triggering order creation...');
    axios.post('http://localhost:5001/api/orders/create', {
        customer: { email: 'test@example.com', emailVerified: true, verificationCode: '123456', name: 'Test User' },
        shipping: { street: '123 Test St', city: 'Test City' },
        items: [{ sku: 'ADJUST-TEST', name: 'Test Item', quantity: 1, unitPrice: 10, total: 10 }],
        manifestValue: 10,
        tax_amount: 1.8,
        gst_percentage: 18,
        subtotal: 10,
        status: 'confirmed'
    }).then(res => {
        console.log('Order created REST response:', res.data.message);
    }).catch(err => {
        console.error('Order creation failed:', err.response?.data || err.message);
    });
});

socket.on('order_created', (data) => {
    console.log('RECEIVED order_created event:', data.order_number);
    setTimeout(() => process.exit(0), 1000);
});

// timeout fallback
setTimeout(() => {
    console.log('Timeout waiting for event');
    process.exit(1);
}, 5000);
