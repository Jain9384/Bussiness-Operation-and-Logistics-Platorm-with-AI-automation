// Test script to verify employee search endpoint
const axios = require('axios');

async function testEmployeeSearch() {
    try {
        console.log('Testing employee search endpoint...');
        console.log('Note: Auth error is expected, but route should be accessible\n');

        const response = await axios.get('http://localhost:5000/api/employees/search', {
            params: {
                search: '',
                role: '',
                department: '',
                status: '',
                page: 1,
                limit: 20
            }
        });

        console.log('✅ Success!');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
            console.log('✅ Route is working! (Authentication required as expected)');
            console.log('Status:', error.response.status);
            console.log('Message:', error.response.data.error || error.response.data.message);
        } else {
            console.log('❌ Error!');
            console.log('Status:', error.response?.status);
            console.log('Error:', error.response?.data || error.message);
        }
    }
}

testEmployeeSearch();
