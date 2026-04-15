/**
 * Targeted Enterprise Risk Migration
 * Only syncs the Risk and OrderRiskEmbedding models to avoid schema conflicts in legacy tables.
 */
require('dotenv').config();
const { sequelize, models } = require('../config/database');
const { Risk, OrderRiskEmbedding } = models;

async function upgrade() {
    console.log('--- 🚀 TARGETED ENTERPRISE RISK UPGRADE ---');
    try {
        await sequelize.authenticate();
        
        console.log('🔄 Syncing Risk model (Unified Reference System)...');
        await Risk.sync({ alter: true });
        
        console.log('🔄 Syncing OrderRiskEmbedding model (Vector Storage)...');
        await OrderRiskEmbedding.sync({ alter: true });
        
        console.log('--- ✅ UPGRADE COMPLETED SUCCESSFULLY ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Upgrade failed:', error);
        process.exit(1);
    }
}

upgrade();
