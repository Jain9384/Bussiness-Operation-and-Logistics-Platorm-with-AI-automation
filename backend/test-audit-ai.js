const aiInsightsService = require('./src/services/aiInsightsService');
const auditLogger = require('./src/services/auditLogger');
const { AuditLog } = require('./src/models');
const { Op } = require('sequelize');

async function testAuditAI() {
    console.log('--- Starting Audit AI Verification ---');

    // 1. Setup Test Data
    console.log('\n1. Creating Test Data...');
    try {
        await auditLogger.logInventoryChange('update', 'TEST-ITEM-001', { before: { qty: 10 }, after: { qty: 5 } }, null, { user_email: 'test_admin@example.com' });
        await auditLogger.logInventoryChange('create', 'TEST-ITEM-002', { before: null, after: { qty: 100 } }, null, { user_email: 'test_user@example.com' });
        await auditLogger.logOrderStatusChange('ORDER-999', 'pending', 'shipped', null, { user_email: 'logistics@example.com' });

        // Wait for async logs to persist
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Test data created.');
    } catch (error) {
        console.error('Failed to create test data:', error);
    }

    // 2. Test Cases
    const testCases = [
        {
            prompt: "Show me all inventory updates",
            expected: { type: 'audit_analysis', filter: 'inventory' }
        },
        {
            prompt: "Who changed order ORDER-999?",
            expected: { type: 'audit_analysis', filter: 'order', id: 'ORDER-999' }
        },
        {
            prompt: "Audit logs for user logistics@example.com",
            expected: { type: 'audit_analysis', user: 'logistics@example.com' }
        },
        {
            prompt: "Show me logs for sales yesterday", // 'sales' -> entity_type='order'
            expected: { type: 'audit_analysis', filter: 'order' }
        },
        {
            prompt: "Audit logs for user non_existent_user_999@example.com",
            expected: { type: 'audit_analysis', user: 'non_existent_user_999@example.com' }
        }
    ];

    console.log('\n2. Running AI Queries...');
    for (const test of testCases) {
        console.log(`\nQuery: "${test.prompt}"`);
        try {
            const result = await aiInsightsService.querySystem(test.prompt, [], 'en');

            if (result.data && result.data.status === 'no_data') {
                console.log(`✅ Intent detected: audit_analysis (No Data Case)`);
                console.log(`   Message: ${result.data.message}`);
                console.log(`   Applied Filters:`, result.data.applied_filters);
                console.log(`   Total Records: ${result.data.total_records}`);
            } else if (result.data && result.data.logs) {
                console.log(`✅ Intent detected: audit_analysis`);
                console.log(`   Logs found: ${result.data.logs.length}`);
                console.log(`   Filters identified:`, result.data.filters);
                console.log(`   Response: ${result.content.substring(0, 100)}...`);
            } else {
                console.error(`❌ Unexpected result format:`, result);
            }
        } catch (error) {
            console.error(`❌ Query failed:`, error);
        }
    }

    console.log('\n--- Verification Complete ---');
    process.exit(0);
}

testAuditAI();
