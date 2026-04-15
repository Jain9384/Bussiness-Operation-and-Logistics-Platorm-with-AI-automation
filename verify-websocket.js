const { io } = require('socket.io-client');

const SOCKET_URL = 'http://localhost:5000';
const socket = io(SOCKET_URL, {
    transports: ['websocket'],
    withCredentials: true
});

console.log('--- WebSocket Verification Started ---');

socket.on('connect', () => {
    console.log('✅ Connected to WebSocket server');
});

socket.on('new_risk', (risk) => {
    console.log('🚀 SUCCESS! Received real-time risk event:');
    console.log(JSON.stringify(risk, null, 2));
    process.exit(0);
});

socket.on('connect_error', (err) => {
    console.error('❌ Connection error:', err.message);
});

// Set a timeout
setTimeout(() => {
    console.log('❌ Timeout: No risk event received within 30 seconds.');
    process.exit(1);
}, 30000);
