require('dotenv').config();
const db = require('./src/config/database');
const copilot = require('./src/services/enterpriseCopilot');

db.initialize({ alter: false }).then(async () => {
    console.log('\n=== Testing ORD-148008 (should NOT exist) ===');
    const r1 = await copilot.processQuery('Show me details for ORD-148008');
    console.log(r1);

    console.log('\n=== Testing ORD-222395 (SHOULD exist) ===');
    const r2 = await copilot.processQuery('Show me details for ORD-222395');
    console.log(r2);

    process.exit(0);
}).catch(e => { console.error(e.message); process.exit(1); });
