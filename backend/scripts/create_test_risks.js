require('dotenv').config();
const { RiskRecord, Order, Inventory } = require('../src/models');
const { sequelize } = require('../src/config/database');

async function createTestRisks() {
    try {
        console.log('Creating samples for all risk levels...');

        // 1. Critical Risk (Delivery Delay)
        await RiskRecord.create({
            risk_type: 'delivery_delay',
            raw_score: 95,
            normalized_score: 9.5,
            severity: 'CRITICAL',
            reference_id: 'TEST-CRIT-001',
            reference_type: 'order',
            risk_factors: { weather: 'Storm', route_closure: true },
            status: 'active'
        });

        // 2. High Risk (Inventory Shortage)
        await RiskRecord.create({
            risk_type: 'inventory_shortage',
            raw_score: 82,
            normalized_score: 8.2,
            severity: 'high',
            reference_id: 'PRD-HIGH-999',
            reference_type: 'product',
            risk_factors: { stock_level: 2, lead_time: '14 days' },
            status: 'active'
        });

        // 3. Medium Risk (Revenue Decline)
        await RiskRecord.create({
            risk_type: 'revenue_decline',
            raw_score: 55,
            normalized_score: 5.5,
            severity: 'medium',
            reference_id: 'CAT-MED-123',
            reference_type: 'category',
            risk_factors: { trend: '-15%', market_shift: 'moderate' },
            status: 'active'
        });

        // 4. Low Risk (Cart Abandonment)
        await RiskRecord.create({
            risk_type: 'cart_abandonment',
            raw_score: 25,
            normalized_score: 2.5,
            severity: 'low',
            reference_id: 'USR-LOW-456',
            reference_type: 'user',
            risk_factors: { count: 5, value: '$120' },
            status: 'active'
        });

        console.log('Successfully created all 4 risk levels!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to create test risks:', error);
        process.exit(1);
    }
}

// Ensure database is connected before running
sequelize.authenticate().then(() => {
    createTestRisks();
});
