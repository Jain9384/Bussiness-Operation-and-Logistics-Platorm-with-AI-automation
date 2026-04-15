const fetch = require('node-fetch');
const API_BASE = 'http://localhost:5002/api';

async function test() {
  console.log('--- TESTING DASHBOARD APIs ---');
  
  const endpoints = [
    '/analytics/kpis',
    '/analytics/sales-overview?range=week',
    '/analytics/monthly-activity'
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(API_BASE + ep);
      const json = await res.json();
      console.log(`\nENDPOINT: ${ep}`);
      console.log('SUCCESS:', json.success);
      console.log('DATA:', JSON.stringify(json.data, null, 2).slice(0, 500) + '...');
    } catch (e) {
      console.error(`FAILED: ${ep}`, e.message);
    }
  }
}

test();
