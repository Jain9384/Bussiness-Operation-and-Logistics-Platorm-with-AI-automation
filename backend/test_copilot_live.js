require('dotenv').config();
const db = require('./src/config/database');

async function testCopilot() {
  try {
    await db.sequelize.authenticate();
    console.log('DB OK\n');

    const copilot = require('./src/services/enterpriseCopilot');

    console.log('=== TEST 1: System Overview ===');
    const r1 = await copilot.processQuery('Give me a full system overview');
    console.log(r1);

    console.log('\n=== TEST 2: Active Risks ===');
    const r2 = await copilot.processQuery('What are the active risks?');
    console.log(r2.substring(0, 600));

    console.log('\n=== TEST 3: Inventory Status ===');
    const r3 = await copilot.processQuery('Show me inventory status');
    console.log(r3.substring(0, 400));

    process.exit(0);
  } catch(e) {
    console.error('ERROR:', e.message);
    process.exit(1);
  }
}
testCopilot();
