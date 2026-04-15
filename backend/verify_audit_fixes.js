const auditLogger = require('./src/services/auditLogger');
const logger = require('./src/utils/logger');

async function testAuditLogger() {
    console.log('Testing AuditLogger methods...');
    
    try {
        console.log('\n--- Testing logAuthAction ---');
        await auditLogger.logAuthAction('login', 'user-123', { 
            email: 'test@example.com', 
            ip_address: '127.0.0.1' 
        });
        
        console.log('\n--- Testing logAction ---');
        await auditLogger.logAction('User', 'Update', 'user-456', 'admin-789');
        
        console.log('\n--- Testing logInventoryChange ---');
        await auditLogger.logInventoryChange('delete', 'inv-999', { name: 'Broken Widget' }, 'user-123', { reason: 'Stock breakage' });
        
        console.log('\n--- Testing logAsync (Middleware style) ---');
        await auditLogger.logAsync({
            entity_type: 'Order',
            entity_id: 'ord-001',
            action: 'create',
            user_id: 'user-123',
            metadata: { user_email: 'tester@admin.com', user_role: 'manager' }
        });

        console.log('\n--- Verification: Checking Stats ---');
        const stats = await auditLogger.getStats();
        console.log('Stats:', stats);
        
        console.log('\nAll tests passed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('AuditLogger Test Failed:', error);
        process.exit(1);
    }
}

testAuditLogger();
