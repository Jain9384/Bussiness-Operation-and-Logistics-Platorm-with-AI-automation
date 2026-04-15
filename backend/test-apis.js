// Test script to verify Cart and Delete APIs
// Run with: node backend/test-apis.js

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// You need to replace this with a valid token from your login
const TOKEN = 'YOUR_TOKEN_HERE';

const config = {
    headers: { Authorization: `Bearer ${TOKEN}` }
};

async function testCartAPI() {
    console.log('\n=== Testing Cart API ===');
    try {
        const response = await axios.post(
            `${BASE_URL}/cart`,
            { inventory_id: 1, quantity: 1 },
            config
        );
        console.log('✅ Cart API Success:', response.data);
        return true;
    } catch (error) {
        console.log('❌ Cart API Error:', error.response?.data || error.message);
        return false;
    }
}

async function testDeleteAPI() {
    console.log('\n=== Testing Delete API ===');
    try {
        const response = await axios.delete(
            `${BASE_URL}/inventory/999`, // Use a test ID
            config
        );
        console.log('✅ Delete API Success:', response.data);
        return true;
    } catch (error) {
        console.log('❌ Delete API Error:', error.response?.data || error.message);
        return false;
    }
}

async function runTests() {
    console.log('Starting API Tests...');
    console.log('Make sure to replace TOKEN with a valid auth token!');

    await testCartAPI();
    await testDeleteAPI();

    console.log('\n=== Tests Complete ===');
}

runTests();
