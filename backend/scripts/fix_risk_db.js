const { sequelize } = require('../src/models');
const logger = require('../src/utils/logger');

async function fixDatabase() {
    try {
        logger.info('Starting database fix for RiskRecords...');

        // 1. Add user_id column if it doesn't exist
        await sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='risk_records' AND column_name='user_id') THEN
          ALTER TABLE risk_records ADD COLUMN user_id INTEGER;
        END IF;
      END $$;
    `);
        logger.info('✅ Column user_id checked/added');

        // 2. Update ENUM values for risk_type
        // Postgres doesn't allow direct ALTER TYPE for ENUMs in some cases easily in a script without handling existing ones.
        // We'll use the "IF NOT EXISTS" approach if possible or just try-catch the specific value addition.
        try {
            await sequelize.query(`ALTER TYPE "enum_risk_records_risk_type" ADD VALUE IF NOT EXISTS 'high_risk_order'`);
            logger.info('✅ ENUM value high_risk_order checked/added');
        } catch (e) {
            if (e.message.includes('already exists')) {
                logger.info('ℹ️  ENUM value high_risk_order already exists');
            } else {
                logger.warn('⚠️  Could not update ENUM type manually. This might be normal if the type is different than expected.');
                console.error(e);
            }
        }

        // 3. Update reference_id to STRING to support UUIDs
        await sequelize.query(`ALTER TABLE risk_records ALTER COLUMN reference_id TYPE VARCHAR(100)`);
        logger.info('✅ Column reference_id altered to VARCHAR(100)');

        logger.info('Database fix completed successfully');
    } catch (error) {
        logger.error('Error fixing database:', error);
    } finally {
        process.exit();
    }
}

fixDatabase();
