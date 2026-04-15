const axios = require('axios');

const endpoints = [
    '/api/inventory/summary',
    '/api/employees/stats',
    '/api/employees/search?query=a',
    '/api/risks/dashboard'
];

(async () => {
    // Need to login first to get token
    let token = '';
    try {
        const login = await axios.post('http://localhost:5002/api/auth/login', { 
            email: 'admin@logistics.com', 
            password: 'password123' 
        });
        token = login.data.data.token;
    } catch (err) {
        console.error("Login failed:", err.message);
        return;
    }

    for (let ep of endpoints) {
        try {
            const res = await axios.get(`http://localhost:5002${ep}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(`✅ ${ep}`, res.data);
        } catch (err) {
            console.log(`❌ ${ep}`, err.response?.data?.message || err.message);
        }
    }
})();
