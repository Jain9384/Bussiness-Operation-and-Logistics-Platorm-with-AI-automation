const jwt = require('jsonwebtoken');
const axios = require('axios');

async function testAI() {
    const payload = {
        id: 1,
        uid: 1,
        email: 'admin@logistics.com',
        role: 'admin'
    };

    const secret = 'your-jwt-secret-key';
    const token = jwt.sign(payload, secret);

    const queries = [
        "Show inventory summary",
        "Inventory distribution",
        "Show stock movement last 6 months",
        "Show details of AGG_001"
    ];

    for (const q of queries) {
        console.log(`\n\n--- TESTING QUERY: "${q}" ---`);
        try {
            const response = await axios.post('http://localhost:5002/api/chat', {
                query: q
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log('RESPONSE TEXT:\n', response.data.response || response.data);
        } catch (e) {
            console.error('ERROR:', e.response ? e.response.data : e.message);
        }
    }
}

testAI();
