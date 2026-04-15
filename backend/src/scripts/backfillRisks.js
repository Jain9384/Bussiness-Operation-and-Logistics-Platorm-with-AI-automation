/**
 * Risk Migration Script
 * One-time backfill for all existing active orders to populate the Risk dashboard.
 */
require('dotenv').config();
const { models, sequelize } = require('../config/database');
const { Order } = models;
const { Op } = require('sequelize');
const riskIntelligenceService = require('../services/riskIntelligenceService');

async function backfillRisks() {
    console.log('--- 🚀 STARTING ENTERPRISE RISK BACKFILL ---');
    try {
        await sequelize.authenticate();
        
        // Fetch all non-final orders
        const activeOrders = await Order.findAll({
            where: {
                status: { [Op.notIn]: ['Delivered', 'Cancelled', 'delivered', 'cancelled'] }
            },
            attributes: ['id', 'order_id']
        });

        console.log(`🔍 Found ${activeOrders.length} active orders requiring risk profiles.`);

        for (let i = 0; i < activeOrders.length; i++) {
            const order = activeOrders[i];
            console.log(`[${i+1}/${activeOrders.length}] Processing ${order.order_id}...`);
            await riskIntelligenceService.calculateAndPersist(order.id);
        }

        console.log('--- ✅ BACKFILL COMPLETED SUCCESSFULLY ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Backfill failed:', error);
        process.exit(1);
    }
}

// Check if running from CLI
if (require.main === module) {
    backfillRisks();
}

module.exports = backfillRisks;
