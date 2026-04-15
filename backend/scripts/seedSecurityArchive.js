const { sequelize, models } = require('../src/config/database');
const { AuditLog, User } = models;
const { v4: uuidv4 } = require('uuid');

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Seeding Enterprise Security Archive...');

        // 1. Get/Create a test user
        let user = await User.findOne({ where: { role: 'admin' } });
        if (!user) {
            user = await User.create({
                name: 'Admin User',
                email: 'admin@logistics.com',
                password: 'password123',
                role: 'admin'
            });
        }

        // 2. Define Smart Timeline
        const events = [
            {
                event_type: 'USER_LOGIN',
                entity_type: 'AUTH',
                user_email: user.email,
                user_role: user.role,
                metadata: { ip: '192.168.1.45', location: 'Chennai', device: 'Chrome/Win10', action_details: 'Successful portal access' }
            },
            {
                event_type: 'INVENTORY_UPDATE',
                entity_type: 'INVENTORY',
                user_email: user.email,
                user_role: user.role,
                metadata: { ip: '192.168.1.45', action_details: 'Stock adjustment for SKU-402: 150 -> 210' }
            },
            {
                event_type: 'ORDER_CREATED',
                entity_type: 'ORDERS',
                user_email: 'customer@client.com',
                user_role: 'customer',
                metadata: { ip: '45.12.33.1', location: 'Singapore', action_details: 'High-value bulk order ORD-9932 initiated' }
            },
            {
                event_type: 'RISK_ALERT',
                entity_type: 'RISK',
                user_email: 'SYSTEM',
                user_role: 'AUTOMATED',
                metadata: { device: 'Edge AI Node', action_details: 'Anomaly detected: Late delivery probability > 85% for Route NH-48' }
            },
            {
                event_type: 'AI_AGENT',
                entity_type: 'LOGISTICS',
                user_email: 'AI_AGENT',
                user_role: 'AI_AGENT',
                metadata: { action_details: 'Autonomous rerouting initiated for SHP-LIVE-002 via Mumbai Bypass', reason: 'High risk of congestion delay' }
            },
            {
                event_type: 'SYSTEM_ALERT',
                entity_type: 'SECURITY',
                user_email: 'SYSTEM',
                user_role: 'AUTOMATED',
                metadata: { ip: '10.0.0.1', action_details: 'Integrity scan completed. 100% block consistency verified.' }
            }
        ];

        // 3. Populate with more variations
        const bulkEvents = [];
        for (let i = 0; i < 50; i++) {
            const base = events[i % events.length];
            const timestamp = new Date(Date.now() - (i * 30 * 60 * 1000)); // Every 30 mins back in time
            bulkEvents.push({
                ...base,
                id: uuidv4(),
                timestamp,
                created_at: timestamp,
                updated_at: timestamp
            });
        }

        await AuditLog.bulkCreate(bulkEvents);

        console.log('Security Archive Seeded Successfully (50+ events).');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
