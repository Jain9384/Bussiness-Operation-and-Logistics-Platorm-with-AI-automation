require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function runPatch() {
    try {
        await sequelize.query(`
            ALTER TABLE orders 
            ADD COLUMN IF NOT EXISTS customer_id UUID;
        `);

        console.log("✅ orders table patched successfully with customer_id");
        process.exit(0);

    } catch (err) {
        console.error("❌ Patch failed", err);
        process.exit(1);
    }
}

runPatch();
