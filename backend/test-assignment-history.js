// Test assignment history endpoint
const axios = require('axios');

async function testAssignmentHistory() {
    try {
        console.log('Testing assignment history endpoint...');
        console.log('Note: Testing with employee_id = 1\n');

        const response = await axios.get('http://localhost:5000/api/employees/1/assignments');

        console.log('✅ Success!');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
            console.log('✅ Route is working! (Authentication required as expected)');
            console.log('Status:', error.response.status);
        } else {
            console.log('❌ Error!');
            console.log('Status:', error.response?.status);
            console.log('Error:', JSON.stringify(error.response?.data, null, 2) || error.message);
        }
    }
}

testAssignmentHistory();
