const { sequelize, models } = require('../src/config/database');
const { AuditLog, User } = models;

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Seeding Standardized Audit Logs...');

        const user = await User.findOne();
        const userId = user ? user.id : null;

        const auditData = [
            { module: 'Inventory', event_type: 'UPDATE_STOCK', status: 'SUCCESS', user_id: userId },
            { module: 'Orders', event_type: 'CREATE_ORDER', status: 'SUCCESS', user_id: userId },
            { module: 'Logistics', event_type: 'DISPATCH_SHIPMENT', status: 'SUCCESS', user_id: userId },
            { module: 'Risk', event_type: 'MITIGATE_RISK', status: 'SUCCESS', user_id: userId },
            { module: 'Inventory', event_type: 'LOW_STOCK_ALERT', status: 'WARNING', user_id: userId },
            { module: 'Orders', event_type: 'STATUS_CHANGE', status: 'SUCCESS', user_id: userId },
            { module: 'Inventory', event_type: 'AUDIT_COMPLETE', status: 'SUCCESS', user_id: userId }
        ];

        for (const log of auditData) {
            await AuditLog.create(log);
        }

        console.log('Audit Logs Seeded Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Audit Seeding failed:', error);
        process.exit(1);
    }
}

seed();
