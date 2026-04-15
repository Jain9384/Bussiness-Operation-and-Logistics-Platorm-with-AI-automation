const axios = require('axios');
const fs = require('fs');

async function testGetOrder() {
    try {
        const id = 18;
        console.log("Testing GET for order ID:", id);

        const res = await axios.get(`http://localhost:5002/api/orders/${id}`);
        console.log("Success:", res.status);
    } catch (err) {
        let errorData = err.message;
        if (err.response && err.response.data) {
            errorData = err.response.data;
        }
        fs.writeFileSync('error_out.json', JSON.stringify(errorData, null, 2));
        console.log("Wrote error to error_out.json");
    }
}

testGetOrder();
