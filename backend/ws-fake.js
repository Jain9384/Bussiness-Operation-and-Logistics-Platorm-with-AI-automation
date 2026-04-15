const io = require('socket.io-client');
const socket = io('http://localhost:5001', { transports: ['websocket'] });

socket.on('connect', () => {
    console.log('Test client connected via WebSocket');

    // Fake an order_created event payload similar to what backend sends
    const fakeOrder = {
        order_id: 9999,
        order_number: "ORD-TEST-9999",
        customer: { first_name: "Test", last_name: "User", email: "test@ex.com" },
        total_amount: 123.45,
        status: "CONFIRMED",
        created_at: new Date().toISOString()
    };

    // We cannot emit *to* the server and expect the server to reflect it back automatically unless the server has that logic.
    // The server only reflects agi_stream or emits order_created internally.
    console.log('Test client ready. Exiting.');
    process.exit(0);
});
