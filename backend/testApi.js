const http = require('http');

function get(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
}

async function test() {
    try {
        const orders = await get('http://localhost:5002/api/orders');
        console.log('Orders API length:', orders.length);
        console.log('Orders snippet:', orders.substring(0, 200));

        const analytics = await get('http://localhost:5002/api/analytics/dashboard');
        console.log('\nAnalytics API length:', analytics.length);
        console.log('Analytics snippet:', analytics.substring(0, 200));
        
        const events = await get('http://localhost:5002/api/events');
        console.log('\nEvents API length:', events.length);
        console.log('Events snippet:', events.substring(0, 200));
    } catch (e) {
        console.error(e);
    }
}
test();
