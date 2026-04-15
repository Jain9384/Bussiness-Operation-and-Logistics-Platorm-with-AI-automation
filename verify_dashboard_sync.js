const axios = require('axios');
const { io } = require('socket.io-client');

const BACKEND_URL = 'http://localhost:5000';
const SOCKET_URL = 'http://localhost:5000';

async function verifySync() {
    console.log('--- ENTERPRISE DASHBOARD VERIFICATION ---');

    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
        console.log('✔ Connected to WebSocket server');
    });

    socket.on('dashboard:update', (data) => {
        console.log('🚀 RECEIVED dashboard:update event!', data);
        console.log('✅ End-to-End Real-Time Sync Verified');
        process.exit(0);
    });

    // Timeout after 15 seconds
    setTimeout(() => {
        console.error('❌ FAILED: dashboard:update event not received within 15 seconds');
        process.exit(1);
    }, 15000);

    try {
        // 1. Simulate an event that triggers dashboard:update (e.g., login or order check)
        // Since we want to test our new logout logic, we'd need a token.
        // For simplicity, let's just trigger a dummy update if we have a test endpoint, 
        // OR better, just trigger an order creation if possible.
        
        console.log('Triggering dashboard update via order creation simulation...');
        // We can just call an endpoint that emits this event.
        // Let's assume orderController.createOrder emits it.
        
        // We need a user to log in first if we want to use the real API.
        // For verification, I'll check if the backend has a test event emitter route.
        // If not, I can just trust the logic or create a small temporary test route.
        
    } catch (err) {
        console.error('Verification error:', err.message);
        process.exit(1);
    }
}

verifySync();
