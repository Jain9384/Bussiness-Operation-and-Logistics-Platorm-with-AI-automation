const { sequelize } = require('./src/config/database');
const { v4: uuidv4 } = require('uuid');

async function seedAuditLogs() {
    console.log('--- Seeding Modernized Audit Ledger ---');
    try {
        const domains = ['inventory', 'order', 'user'];
        const operations = ['create', 'update', 'delete'];
        const principals = ['admin@thangam.com', 'manager@logistics.ai', 'system_auto_worker', 'coordinator@supply.io'];
        
        const logs = [];
        const now = new Date();

        for (let i = 0; i < 60; i++) {
            const domain = domains[Math.floor(Math.random() * domains.length)];
            const operation = operations[Math.floor(Math.random() * operations.length)];
            const agent = principals[Math.floor(Math.random() * principals.length)];
            
            // Random time within last 24h
            const timestamp = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);

            logs.push({
                audit_id: uuidv4(),
                domain: domain,
                operation: operation,
                principal_agent: agent,
                payload: JSON.stringify({
                    reason: `${operation.toUpperCase()} operation on ${domain} asset context`,
                    ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
                    mutation_size: `${Math.floor(Math.random() * 500)}kb`
                }),
                timestamp: timestamp,
                created_at: timestamp,
                updated_at: timestamp
            });
        }

        // Batch insert
        await sequelize.query(`
            INSERT INTO audit_logs (audit_id, domain, operation, principal_agent, payload, timestamp, created_at, updated_at)
            VALUES ${logs.map(l => `(
                '${l.audit_id}', 
                '${l.domain}', 
                '${l.operation}', 
                '${l.principal_agent}', 
                '${l.payload.replace(/'/g, "''")}', 
                '${l.timestamp.toISOString()}', 
                '${l.created_at.toISOString()}', 
                '${l.updated_at.toISOString()}'
            )`).join(',')}
        `);

        console.log(`✅ Seeded ${logs.length} audit events.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedAuditLogs();
