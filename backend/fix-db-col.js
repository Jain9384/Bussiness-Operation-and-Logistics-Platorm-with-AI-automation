const { sequelize } = require('./src/config/database');

async function fixDb() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        await sequelize.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS "unit" VARCHAR(20) DEFAULT 'units';`);
        console.log('Added unit column successfully.');
    } catch (error) {
        console.error('Error altering table:', error.message);
    } finally {
        await sequelize.close();
    }
}

fixDb();
