require('dotenv').config({ path: './backend/.env' });
const { generateBOQ } = require('./backend/src/services/boqService');

async function testBOQ() {
    try {
        console.log('Testing generateBOQ for 2500 sqft...');
        const result = await generateBOQ(2500, "Test Project");
        console.log('SUCCESS: BOQ generated!');
        console.log('Result length:', result.result.length);
        console.log('Grand Total:', result.grandTotal);
    } catch (error) {
        console.error('FAILURE: generateBOQ failed!');
        console.error('Error message:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        process.exit();
    }
}

testBOQ();
