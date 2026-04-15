const axios = require('axios');
async function test() {
    try {
        const loginRes = await axios.post('http://localhost:5002/api/auth/login', { email: 'admin@logistics.com', password: 'password123' });
        const token = loginRes.data.data.token;
        console.log('Login successful');

        const registerRes = await axios.post('http://localhost:5002/api/inventory/assets/register', {
            asset_name: 'Test Asset',
            sku: 'TST-' + Date.now(),
            quantity: 10,
            price: 100,
            location: 'Warehouse 1'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Register Response:', registerRes.data);
    } catch (e) {
        console.error('Error:', e.response ? e.response.data : e.message);
    }
}
test();
