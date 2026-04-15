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
      console.log('STATUSCODE:', res.status);
      console.log('FULL JSON:', JSON.stringify(json, null, 2));
    } catch (e) {
      console.error(`FAILED: ${ep}`, e.message);
    }
  }
}

test();
