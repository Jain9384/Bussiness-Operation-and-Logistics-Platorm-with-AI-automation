require('dotenv').config();
const db = require('./src/config/database');

db.initialize({ alter: false }).then(async () => {
    const { sequelize } = require('./src/config/database');
    
    // Check actual columns in orders table
    const cols = await sequelize.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name='orders' ORDER BY column_name",
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('ORDERS COLUMNS:', cols.map(c => c.column_name).join(', '));

    // Get a real sample of 3 orders
    const sample = await sequelize.query("SELECT * FROM orders LIMIT 3", { type: sequelize.QueryTypes.SELECT });
    console.log('\nSAMPLE ORDERS:');
    sample.forEach((o, i) => {
        console.log(`\nOrder ${i + 1}:`);
        Object.entries(o).forEach(([k, v]) => {
            if (v !== null && v !== undefined && String(v).trim() !== '') {
                console.log(`  ${k}: ${v}`);
            }
        });
    });

    process.exit(0);
}).catch(e => { console.error('ERROR:', e.message); process.exit(1); });
