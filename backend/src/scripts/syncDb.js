/**
 * Database Synchronization Script (Enterprise Upgrade)
 * One-time execution to update schema for unified risks and vector storage.
 */
require('dotenv').config();
const { sequelize, initialize } = require('../config/database');

async function syncDb() {
    console.log('--- 🚀 STARTING ENTERPRISE DATABASE UPGRADE ---');
    try {
        // Authenticate and run initialize which associates all models
        await initialize();
        
        console.log('🔄 Syncing models with { alter: true }...');
        // Force synchronization of the Risk model and OrderRiskEmbedding model
        await sequelize.sync({ alter: true });
        
        console.log('--- ✅ DATABASE UPGRADE COMPLETED SUCCESSFULLY ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Database upgrade failed:', error);
        process.exit(1);
    }
}

syncDb();
