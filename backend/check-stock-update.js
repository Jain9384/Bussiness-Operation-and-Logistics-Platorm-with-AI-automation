const axios = require('axios');

async function testStockUpdate() {
    try {
        console.log('Testing inventory restock endpoint...');
        // Using item ID 2 (Drone Battery Pack X100) from previous output
        const response = await axios.post('http://localhost:5001/api/inventory/2/restock', {
            quantity: 5,
            unit_cost: 45.00,
            notes: 'Test restock',
            reference_id: 'TEST-123'
        });

        console.log('Success!');
        console.log(response.data);
    } catch (error) {
        console.log('Error occurred. Saving to restock-response.json');
        const errObj = error.response ? { status: error.response.status, data: error.response.data } : { message: error.message };
        require('fs').writeFileSync('restock-response.json', JSON.stringify(errObj, null, 2));
    }
}

testStockUpdate();
