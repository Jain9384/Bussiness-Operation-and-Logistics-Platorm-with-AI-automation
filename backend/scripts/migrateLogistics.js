const { sequelize } = require('../src/config/database');

async function run() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        
        await sequelize.query('ALTER TABLE "shipments" ADD COLUMN IF NOT EXISTS "risk_level" TEXT DEFAULT \'LOW\'');
        await sequelize.query('ALTER TABLE "shipments" ADD COLUMN IF NOT EXISTS "delay_days" INTEGER DEFAULT 0');
        await sequelize.query('ALTER TABLE "shipments" ADD COLUMN IF NOT EXISTS "current_location" TEXT');
        
        console.log('Shipment columns added successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error.message);
        process.exit(1);
    }
}

run();
