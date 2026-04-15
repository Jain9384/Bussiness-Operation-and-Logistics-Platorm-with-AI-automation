const logger = require('../utils/logger');
const { models } = require('../config/database');
const { AuditLog } = models;

/**
 * Enterprise AI Audit Service - Refactored for 9-Module Schema
 */
class AIAuditService {
    
    async log(data) {
        try {
            const { query, intent, response, confidence } = data;
            
            await AuditLog.create({
                module: 'AI_ASSISTANT',
                action: 'Query',
                user_id: data.userId || 'AI_SYSTEM',
                status: 'Success',
                timestamp: new Date()
            });
            // Detailed AI logs can go to a specialized metadata field if needed
        } catch (error) {
            logger.error('[AI Audit] Failed to log interaction:', error.message);
        }
    }

    async getRecentLogs(limit = 50) {
        try {
            return await AuditLog.findAll({
                where: { module: 'AI_ASSISTANT' },
                order: [['timestamp', 'DESC']],
                limit
            });
        } catch (error) {
            logger.error('[AI Audit] Failed to fetch logs:', error.message);
            return [];
        }
    }
}

module.exports = new AIAuditService();
