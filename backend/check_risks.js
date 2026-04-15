require('dotenv').config();
const { Risk } = require('./src/config/database');

async function check() {
    try {
        const risks = await Risk.findAll();
        console.log(`Total Risks found: ${risks.length}`);
        risks.forEach(r => {
            console.log(`- ID: ${r.id}, Type: ${r.risk_type}, Level: ${r.risk_level}, Score: ${r.risk_score}`);
            console.log(`  Reason: ${r.reason}`);
        });
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

check();
