const { sequelize } = require('./src/config/database');

async function updateEnum() {
    try {
        await sequelize.authenticate();
        console.log('Adding restock to enum...');
        await sequelize.query("ALTER TYPE enum_audit_logs_action ADD VALUE 'restock'");
        console.log('Enum updated successfully.');
    } catch (e) {
        if (e.message.includes('already exists')) {
            console.log('Enum value already exists.');
        } else {
            console.error('Error updating enum:', e);
        }
    } finally {
        await sequelize.close();
    }
}
updateEnum();
