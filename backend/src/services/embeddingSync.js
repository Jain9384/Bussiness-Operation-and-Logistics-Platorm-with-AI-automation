const hybridSearchService = require('./hybridSearchService');
const aiLogger = require('../utils/aiLogger');
const { Sequelize } = require('sequelize');

// Lazy-load database to break circular dependency
const getDb = () => require('../config/database');

/**
 * Embedding Synchronization Service
 * 
 * Handles real-time synchronization of embeddings when database records change.
 * Processes embedding sync queue with batch processing and retry logic.
 */
class EmbeddingSyncService {
    constructor() {
        this.isProcessing = false;
        this.batchSize = 10;
        this.retryLimit = 3;
        this.processInterval = null;
    }

    /**
     * Start background processing
     */
    startProcessing(intervalSeconds = 30) {
        if (this.processInterval) {
            aiLogger.warn('Embedding sync already running');
            return;
        }

        aiLogger.info(`Starting embedding sync processor (every ${intervalSeconds}s)`);

        this.processInterval = setInterval(async () => {
            await this.processQueue();
        }, intervalSeconds * 1000);

        // Run immediately
        this.processQueue();
    }

    /**
     * Stop background processing
     */
    stopProcessing() {
        if (this.processInterval) {
            clearInterval(this.processInterval);
            this.processInterval = null;
            aiLogger.info('Stopped embedding sync processor');
        }
    }

    /**
     * Process pending items in sync queue
     */
    async processQueue() {
        if (this.isProcessing) {
            aiLogger.debug('Sync processor already running, skipping');
            return;
        }

        this.isProcessing = true;

        try {
            const db = getDb();
            // Get pending items
            const pendingItems = await db.sequelize.query(`
                SELECT id, table_name, record_id, operation
                FROM embedding_sync_queue
                WHERE status = 'pending'
                  AND retry_count < :retryLimit
                ORDER BY created_at ASC
                LIMIT :batchSize
            `, {
                replacements: {
                    retryLimit: this.retryLimit,
                    batchSize: this.batchSize
                },
                type: Sequelize.QueryTypes.SELECT
            });

            if (pendingItems.length === 0) {
                aiLogger.debug('No pending embedding sync items');
                return;
            }

            aiLogger.info(`Processing ${pendingItems.length} embedding sync items`);

            for (const item of pendingItems) {
                await this.processSyncItem(item);
            }

        } catch (error) {
            aiLogger.error('Embedding sync queue processing error', {
                error: error.message,
                stack: error.stack
            });
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * Process a single sync item
     */
    async processSyncItem(item) {
        const { id, table_name, record_id, operation } = item;

        try {
            aiLogger.debug('Processing sync item', { id, table_name, record_id, operation });

            if (operation === 'DELETE') {
                // For deletes, we don't need to generate embeddings
                await this.markProcessed(id);
                return;
            }

            //Fetch record data
            const recordData = await this.fetchRecordData(table_name, record_id);

            if (!recordData) {
                aiLogger.warn('Record not found', { table_name, record_id });
                await this.markFailed(id, 'Record not found');
                return;
            }

            // Generate text content for embedding
            const textContent = this.extractTextContent(table_name, recordData);

            if (!textContent || textContent.trim().length === 0) {
                aiLogger.warn('No text content to embed', { table_name, record_id });
                await this.markProcessed(id);
                return;
            }

            // Generate and store embedding
            const result = await hybridSearchService.indexDocument(
                table_name,
                record_id,
                textContent
            );

            if (result.success) {
                await this.markProcessed(id);
                aiLogger.info('Embedding synced successfully', {
                    table_name,
                    record_id
                });
            } else {
                await this.markForRetry(id, result.error);
            }

        } catch (error) {
            aiLogger.error('Sync item processing error', {
                id,
                error: error.message
            });
            await this.markForRetry(id, error.message);
        }
    }

    /**
     * Fetch record data from table
     */
    async fetchRecordData(tableName, recordId) {
        try {
            const db = getDb();
            // Dynamically determine the primary key column name
            const modelName = Object.keys(db.models).find(
                key => db.models[key].tableName === tableName
            );
            
            const primaryKey = modelName ? db.models[modelName].primaryKeyAttribute : 'id';

            const result = await db.sequelize.query(`
                SELECT * FROM ${tableName} WHERE ${primaryKey} = :recordId
            `, {
                replacements: { recordId },
                type: Sequelize.QueryTypes.SELECT
            });

            return result[0] || null;

        } catch (error) {
            aiLogger.error('Fetch record data error', {
                tableName,
                recordId,
                error: error.message
            });
            return null;
        }
    }

    /**
     * Extract text content for embedding based on table
     */
    extractTextContent(tableName, record) {
        let text = '';

        switch (tableName) {
            case 'orders':
                text = `Order ${record.order_id || record.id}. `;
                if (record.customer_name) text += `Customer: ${record.customer_name}. `;
                if (record.status) text += `Status: ${record.status}. `;
                if (record.total_amount) text += `Amount: $${record.total_amount}. `;
                if (record.shipping_address) text += `Address: ${record.shipping_address}. `;
                if (record.order_date) text += `Date: ${record.order_date}. `;
                break;

            case 'inventory':
                text = `Product: ${record.product_name || `ID ${record.id}`}. `;
                if (record.category) text += `Category: ${record.category}. `;
                if (record.quantity) text += `Quantity: ${record.quantity}. `;
                if (record.reorder_point) text += `Reorder point: ${record.reorder_point}. `;
                break;

            case 'shipments':
                text = `Shipment ${record.shipment_id || record.id}. `;
                if (record.status) text += `Status: ${record.status}. `;
                if (record.origin) text += `From: ${record.origin}. `;
                if (record.destination) text += `To: ${record.destination}. `;
                if (record.tracking_number) text += `Tracking: ${record.tracking_number}. `;
                break;

            case 'audit_logs':
                text = `Audit log: ${record.action || 'Action'} on ${record.entity_type || 'entity'}. `;
                if (record.details) {
                    const details = typeof record.details === 'string'
                        ? record.details
                        : JSON.stringify(record.details);
                    text += `Details: ${details}. `;
                }
                break;

            case 'product_risk_assessments':
                text = `Risk assessment. `;
                if (record.risk_level) text += `Level: ${record.risk_level}. `;
                if (record.risk_type) text += `Type: ${record.risk_type}. `;
                if (record.description) text += `Description: ${record.description}. `;
                break;

            case 'risks':
                text = `Operational Risk. `;
                if (record.order_id) text += `Order ID: ${record.order_id}. `;
                if (record.risk_type) text += `Risk Type: ${record.risk_type}. `;
                if (record.risk_level) text += `Level: ${record.risk_level}. `;
                if (record.reason) text += `Reason: ${record.reason}. `;
                if (record.suggested_action) text += `Action: ${record.suggested_action}. `;
                break;

            case 'daily_summaries':
                text = `Daily Summary for ${record.summary_date}. `;
                text += `Orders: ${record.total_orders} total, ${record.completed_orders} completed, ${record.cancelled_orders} cancelled. `;
                text += `Risks: ${record.active_risks} active, ${record.critical_risks} critical. `;
                if (record.ai_generated_summary) text += `${record.ai_generated_summary} `;
                if (record.ai_insights) text += `Insights: ${record.ai_insights} `;
                break;

            default:
                // Generic extraction
                if (record.name) text += `${record.name}. `;
                if (record.description) text += `${record.description}. `;
                if (record.title) text += `${record.title}. `;
        }

        return text.trim();
    }

    /**
     * Mark sync item as processed
     */
    async markProcessed(syncId) {
        try {
            const db = getDb();
            await db.sequelize.query(`
                UPDATE embedding_sync_queue
                SET status = 'processed',
                    processed_at = NOW()
                WHERE id = :syncId
            `, {
                replacements: { syncId }
            });
        } catch (error) {
            aiLogger.error('Mark processed error', { syncId, error: error.message });
        }
    }

    /**
     * Mark sync item for retry
     */
    async markForRetry(syncId, errorMessage) {
        try {
            await db.sequelize.query(`
                UPDATE embedding_sync_queue
                SET retry_count = retry_count + 1,
                    error_message = :errorMessage,
                    status = CASE 
                        WHEN retry_count + 1 >= :retryLimit THEN 'failed'
                        ELSE 'pending'
                    END
                WHERE id = :syncId
            `, {
                replacements: {
                    syncId,
                    errorMessage,
                    retryLimit: this.retryLimit
                }
            });

            aiLogger.warn('Sync item marked for retry', { syncId, errorMessage });

        } catch (error) {
            aiLogger.error('Mark for retry error', { syncId, error: error.message });
        }
    }

    /**
     * Mark sync item as failed
     */
    async markFailed(syncId, errorMessage) {
        try {
            const db = getDb();
            await db.sequelize.query(`
                UPDATE embedding_sync_queue
                SET status = 'failed',
                    error_message = :errorMessage,
                    processed_at = NOW()
                WHERE id = :syncId
            `, {
                replacements: { syncId, errorMessage }
            });
        } catch (error) {
            aiLogger.error('Mark failed error', { syncId, error: error.message });
        }
    }

    /**
     * Manually queue an item for sync
     */
    async queueSync(tableName, recordId, operation = 'UPDATE') {
        try {
            const db = getDb();
            await db.sequelize.query(`
                INSERT INTO embedding_sync_queue (table_name, record_id, operation)
                VALUES (:tableName, :recordId, :operation)
            `, {
                replacements: { tableName, recordId, operation }
            });

            aiLogger.info('Manually queued embedding sync', {
                tableName,
                recordId,
                operation
            });

            return { success: true };

        } catch (error) {
            aiLogger.error('Queue sync error', { error: error.message });
            return { success: false, error: error.message };
        }
    }

    /**
     * Get sync queue statistics
     */
    async getStats() {
        try {
            const db = getDb();
            const stats = await db.sequelize.query(`
                SELECT 
                    status,
                    COUNT(*) as count,
                    AVG(retry_count) as avg_retries
                FROM embedding_sync_queue
                GROUP BY status
            `, {
                type: Sequelize.QueryTypes.SELECT
            });

            return stats;

        } catch (error) {
            aiLogger.error('Get sync stats error', { error: error.message });
            return [];
        }
    }
}

// Export singleton instance
module.exports = new EmbeddingSyncService();
