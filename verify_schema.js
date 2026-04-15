const { models, sequelize } = require('./backend/src/config/database');

async function verify() {
    try {
        const [ordersCols] = await sequelize.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'orders' 
            AND column_name IN ('latitude', 'longitude');
        `);
        console.log('Orders columns:', ordersCols);

        const [risksCols] = await sequelize.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'risks' 
            AND column_name IN ('latitude', 'longitude');
        `);
        console.log('Risks columns:', risksCols);

        process.exit(0);
    } catch (e) {
        console.error('Verification failed:', e.message);
        process.exit(1);
    }
}

verify();
