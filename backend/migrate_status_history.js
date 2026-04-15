const { sequelize } = require('./src/config/database');

async function alterTable() {
    try {
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS ai_triggered BOOLEAN DEFAULT false;');
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS ai_decision_id UUID;');
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS reason TEXT;');
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT \'{}\';');
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45);');
        await sequelize.query('ALTER TABLE order_status_history ADD COLUMN IF NOT EXISTS changed_by INTEGER;');
        console.log('Successfully added columns to order_status_history');
    } catch (error) {
        console.error('Error adding columns:', error);
    }
}

alterTable();
