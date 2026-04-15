const { sequelize } = require('./backend/src/config/database');

async function fixTable() {
    try {
        console.log('Altering delivery_risk_analysis table...');

        await sequelize.query('ALTER TABLE delivery_risk_analysis ADD COLUMN IF NOT EXISTS place_id VARCHAR(255)');
        console.log('Added place_id column.');

        await sequelize.query('ALTER TABLE delivery_risk_analysis ALTER COLUMN risk_score TYPE DECIMAL(4, 2)');
        console.log('Updated risk_score type.');

        await sequelize.query('ALTER TABLE delivery_risk_analysis ALTER COLUMN weather_score TYPE DECIMAL(4, 2)');
        console.log('Updated weather_score type.');

        await sequelize.query('ALTER TABLE delivery_risk_analysis ALTER COLUMN traffic_score TYPE DECIMAL(4, 2)');
        console.log('Updated traffic_score type.');

        console.log('✅ Table altered successfully!');
    } catch (err) {
        console.error('Failed to alter table:', err.message);
    } finally {
        await sequelize.close();
    }
}

fixTable();
