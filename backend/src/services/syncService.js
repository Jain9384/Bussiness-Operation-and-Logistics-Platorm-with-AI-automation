const axios = require('axios');
const { getIO } = require('../websocket');
const logger = require('../utils/logger');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * SyncService coordinates real-time updates across the platform.
 * Whenever mission-critical data changes, this service:
 * 1. Broadcasts the update to the frontend via WebSockets.
 * 2. Triggers the Vector DB sync in the Python AI microservice.
 */
class SyncService {
    
    /**
     * Notify the entire system of a data change.
     * @param {string} type - Event type (e.g., 'ORDER_CREATED', 'STOCK_UPDATED')
     * @param {object} payload - Optional data about the change
     */
    static async notifyDataChange(type, payload = {}) {
        logger.info(`[SyncService] Data change detected: ${type}`);

        try {
            // 1. Broadcast to Frontend via WebSockets
            const io = getIO();
            if (io) {
                // Targeted events for specific UI listeners
                io.emit('kpi_update', { trigger: type, ...payload });
                io.emit('data_refresh', { type, timestamp: new Date() });
                
                // Generic dashboard update signal
                io.emit('dashboard:update', { 
                    module: type.split('_')[0], 
                    message: `${type} detected. Hydrating dashboard.`,
                    timestamp: new Date() 
                });
            }

            // 2. Trigger Vector DB Sync (AI Assistant Knowledge Base)
            // We use the internal Node.js sync queue
            await this.queueVectorSync(type, payload);

        } catch (err) {
            logger.error(`[SyncService] Notification failed: ${err.message}`);
        }
    }

    /**
     * Map system events to table names for the embedding sync queue.
     */
    static async queueVectorSync(type, payload) {
        try {
            const embeddingSync = require('./embeddingSync');
            let tableName = null;
            let recordId = payload.orderId || payload.assetId || payload.riskId || payload.id;

            if (type.startsWith('ORDER')) tableName = 'orders';
            else if (type.startsWith('INVENTORY') || type.startsWith('STOCK')) tableName = 'inventory_assets';
            else if (type.startsWith('RISK')) tableName = 'risks';
            else if (type.startsWith('EMPLOYEE')) tableName = 'employees';
            else if (type.startsWith('SHIPMENT')) tableName = 'shipments';

            if (tableName && recordId) {
                logger.info(`[SyncService] Queuing Vector DB sync for ${tableName}:${recordId}...`);
                await embeddingSync.queueSync(tableName, recordId, type.includes('CREATED') ? 'INSERT' : 'UPDATE');
            }
        } catch (err) {
            logger.warn(`[SyncService] Vector DB queuing failed: ${err.message}`);
        }
    }
}

module.exports = SyncService;
