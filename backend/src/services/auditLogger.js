const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { AuditLog } = models;
const { Op } = require('sequelize');
const { getIO } = require('../websocket');

/**
 * Enterprise Audit Logger - Modernized for the Analytics Era
 * Standardized schema: domain, operation, principal_agent, payload
 */
class AuditLogger {

    /**
     * Core logging method - IMMUTABLE append-only
     */
    async log(params) {
        try {
            const { 
                domain, 
                operation, 
                reference_id, 
                user_id, 
                principal_agent, 
                user_role, 
                status = 'success', 
                payload = {} 
            } = params;

            const log = await AuditLog.create({
                domain,
                operation,
                reference_id,
                user_id: user_id?.toString(),
                principal_agent,
                user_role,
                status,
                payload,
                timestamp: new Date()
            });

            // Standardized WebSocket Emission
            const io = getIO();
            if (io) {
                const wsData = {
                    audit_id: log.id,
                    domain: log.domain,
                    operation: log.operation,
                    principal_agent: log.principal_agent,
                    user_role: log.user_role,
                    timestamp: log.timestamp,
                    payload: log.payload,
                    // Legacy Aliases for UI Compatibility
                    action: log.operation,
                    entity_type: log.domain,
                    user_email: log.principal_agent,
                    metadata: log.payload
                };
                io.emit('audit_event', wsData);
                io.emit('audit_update', wsData); 
            }

            logger.info(`Audit Entry Created: [${domain}] ${operation} by ${principal_agent || 'SYSTEM'}`);
            return log;
        } catch (error) {
            logger.error('Audit: Logging failed:', error.message);
        }
    }

    /**
     * Enterprise Search Engine with domain filtering
     */
    async search(filters = {}) {
        const { search, domain, limit = 50, offset = 0 } = filters;
        
        const where = {};

        if (search) {
            where[Op.or] = [
                { principal_agent: { [Op.iLike]: `%${search}%` } },
                { operation: { [Op.iLike]: `%${search}%` } },
                { domain: { [Op.iLike]: `%${search}%` } }
            ];
        }

        if (domain && domain !== 'all' && domain !== '') {
            where.domain = domain;
        }

        const logs = await AuditLog.findAll({
            where,
            order: [['timestamp', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        // Map for frontend compatibility
        return logs.map(l => {
            const raw = l.toJSON();
            return {
                ...raw,
                audit_id: raw.id,
                action: raw.operation, // Alias for component compatibility
                entity_type: raw.domain, // Alias for component compatibility
                metadata: raw.payload,   // Alias for component compatibility
                user_email: raw.principal_agent // Alias for component compatibility
            };
        });
    }

    /**
     * Security Archive KPI Engine
     */
    async getStats() {
        const total = await AuditLog.count();

        // 1. Temporal Flux (last 24h)
        const last24h = await AuditLog.count({
            where: {
                timestamp: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            }
        });

        // 2. Event Depth (Total count) - already stored in 'total'

        // 3. Agent Presence (Distinct Active Principals)
        const [agentRes] = await sequelize.query('SELECT COUNT(DISTINCT principal_agent) as count FROM audit_logs');
        const agentPresence = agentRes[0]?.count || 0;

        // 4. Integrity Score (Success Rate)
        const [integrityRes] = await sequelize.query(`
            SELECT 
                (COUNT(*) FILTER (WHERE status = 'success') * 100.0 / NULLIF(COUNT(*), 0)) as score 
            FROM audit_logs
        `);
        const integrityScore = integrityRes[0]?.score ? parseFloat(integrityRes[0].score).toFixed(1) + '%' : '100%';

        return {
            temporal_flux: last24h,
            event_depth: total,
            agent_presence: agentPresence,
            integrity_score: integrityScore
        };
    }

    /**
     * Unified Log Action - Legacy Support
     */
    async logAction(domain, operation, reference_id, user_id) {
        return this.log({ domain, operation, reference_id, user_id });
    }

    /**
     * Async Log Entry - Middleware Support
     */
    async logAsync(params) {
        const { entity_type, entity_id, action, user_id, metadata } = params;
        return this.log({
            domain: entity_type || 'General',
            operation: action || 'unknown',
            reference_id: entity_id,
            user_id: user_id,
            principal_agent: metadata?.user_email || 'anonymous',
            user_role: metadata?.user_role || 'guest',
            payload: metadata
        });
    }

    /**
     * Authentication & Access Control Logging
     */
    async logAuthAction(action, userId, metadata = {}) {
        const { email, role, session_id } = metadata;
        return this.log({
            domain: 'user_management',
            operation: `auth_${action}`,
            reference_id: session_id,
            user_id: userId,
            principal_agent: email || 'system_service',
            user_role: role || 'GUEST',
            status: action.includes('failed') ? 'failure' : 'success',
            payload: metadata
        });
    }

    /**
     * Operational Lifecycle Logging
     */
    async logInventoryChange(operation, reference_id, payload, user_id, metadata = {}) {
        return this.log({
            domain: 'inventory',
            operation,
            reference_id,
            user_id,
            payload: { ...payload, ...metadata }
        });
    }

    /**
     * AI Agent Query Logging
     */
    async logAIQuery(query, userId, email, metadata = {}) {
        return this.log({
            domain: 'ai_assistant',
            operation: 'query',
            reference_id: metadata.session_id,
            user_id: userId,
            principal_agent: email,
            user_role: 'AI_AGENT',
            payload: { ...metadata, query_preview: query.substring(0, 50) }
        });
    }
}

module.exports = new AuditLogger();
