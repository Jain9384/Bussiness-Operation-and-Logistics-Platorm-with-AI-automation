const axios = require('axios');
axios.get('http://localhost:5002/api/command-center/state').then(res => {
    console.log(JSON.stringify(res.data.data.orders.map(o => ({id: o.order_id, name: o.customer_name, addr: o.shipping_address})), null, 2));
}).catch(console.error);
