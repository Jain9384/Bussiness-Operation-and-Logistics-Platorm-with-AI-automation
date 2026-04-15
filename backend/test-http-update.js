const axios = require('axios');

async function test() {
    try {
        // Fetch all assets
        const res1 = await axios.get('http://localhost:5002/api/inventory/ledger');
        const asset = res1.data.data[0];
        
        console.log('Got asset:', asset.id);
        
        // Try updating it
        const updateData = {
            asset_name: asset.asset_name,
            sku: asset.sku,
            location: 'New Location',
            threshold: 20,
            quantity: 50,
            price: 100,
            unit: 'Units'
        };
        
        console.log('Sending PUT /api/inventory/ledger/' + asset.id);
        const res2 = await axios.put('http://localhost:5002/api/inventory/ledger/' + asset.id, updateData);
        console.log('Success:', res2.data);
    } catch (err) {
        if (err.response) {
            console.error('Error Response:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
}
test();
