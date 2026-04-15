const { sequelize } = require('../src/config/database');
const logger = require('../src/utils/logger');

/**
 * Create notification tables
 * Run with: node scripts/create_notification_tables.js
 */

async function createNotificationTables() {
    try {
        logger.info('Creating notification tables...');

        // Create notifications table
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                category VARCHAR(20) NOT NULL CHECK (category IN ('inventory', 'risk', 'revenue', 'system')),
                priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                channels JSONB DEFAULT '["in-app"]'::jsonb,
                delivery_status VARCHAR(20) DEFAULT 'delivered' CHECK (delivery_status IN ('delivered', 'failed', 'muted')),
                metadata JSONB DEFAULT '{}'::jsonb,
                read_at TIMESTAMP,
                acknowledged_at TIMESTAMP,
                acknowledged_by INTEGER REFERENCES users(user_id),
                archived_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        logger.info('Notifications table created');

        // Create indexes
        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
            CREATE INDEX IF NOT EXISTS idx_notifications_category ON notifications(category);
            CREATE INDEX IF NOT EXISTS idx_notifications_priority ON notifications(priority);
            CREATE INDEX IF NOT EXISTS idx_notifications_read_at ON notifications(read_at);
            CREATE INDEX IF NOT EXISTS idx_notifications_acknowledged_at ON notifications(acknowledged_at);
            CREATE INDEX IF NOT EXISTS idx_notifications_archived_at ON notifications(archived_at);
            CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
        `);

        logger.info('Notification indexes created');

        // Create notification_preferences table
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS notification_preferences (
                preference_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id INTEGER NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
                preferences JSONB DEFAULT '{
                    "inventory": {"enabled": true, "channels": ["in-app", "email"], "min_priority": "low"},
                    "risk": {"enabled": true, "channels": ["in-app", "email"], "min_priority": "medium"},
                    "revenue": {"enabled": true, "channels": ["in-app", "email"], "min_priority": "medium"},
                    "system": {"enabled": true, "channels": ["in-app"], "min_priority": "medium"}
                }'::jsonb,
                quiet_hours_start TIME,
                quiet_hours_end TIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        logger.info('Notification preferences table created');

        // Create index
        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS idx_notification_preferences_user_id ON notification_preferences(user_id);
        `);

        logger.info('Notification preference indexes created');

        logger.info('✅ All notification tables created successfully!');
    } catch (error) {
        logger.error('Error creating notification tables:', error);
        throw error;
    }
}

// Run migration
createNotificationTables()
    .then(() => {
        logger.info('Migration complete');
        process.exit(0);
    })
    .catch((error) => {
        logger.error('Migration failed:', error);
        process.exit(1);
    });
