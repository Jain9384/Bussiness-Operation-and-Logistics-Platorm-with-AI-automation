const http = require('http');

function getJSON(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        }).on('error', reject);
    });
}

async function test() {
    try {
        const orders = await getJSON('http://localhost:5002/api/orders');
        console.log('Orders Count:', orders.data?.length);
        console.log('Sample Order:', JSON.stringify(orders.data[0]).substring(0, 100));

        const analytics = await getJSON('http://localhost:5002/api/analytics/dashboard');
        console.log('\nAnalytics Data Keys:', Object.keys(analytics));
        console.log('Analytics Values:', JSON.stringify(analytics));
        
        const risk = await getJSON('http://localhost:5002/api/risk');
        console.log('\nRisk Keys:', Object.keys(risk));
    } catch (e) {
        console.error(e);
    }
}
test();
