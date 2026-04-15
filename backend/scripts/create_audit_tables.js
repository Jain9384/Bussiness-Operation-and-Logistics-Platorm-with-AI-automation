const { sequelize, models } = require('../src/config/database');
const logger = require('../src/utils/logger');

/**
 * Create audit_logs table
 * Run with: node backend/scripts/create_audit_tables.js
 */

async function createAuditTables() {
    try {
        logger.info('Creating audit_logs table...');

        // Use Sequelize sync to create table with indexes
        await models.AuditLog.sync({ force: false });

        logger.info('✅ Audit_logs table created successfully!');

        // Note: Append-only enforcement is handled by Sequelize hooks in the model
        logger.info('Append-only enforcement: Enabled via Sequelize hooks');

    } catch (error) {
        logger.error('Error creating audit tables:', error);
        throw error;
    }
}

// Run migration
createAuditTables()
    .then(() => {
        logger.info('Migration complete');
        process.exit(0);
    })
    .catch((error) => {
        logger.error('Migration failed:', error);
        process.exit(1);
    });
