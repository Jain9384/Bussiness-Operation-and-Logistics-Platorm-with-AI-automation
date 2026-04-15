const auditLogger = require('../services/auditLogger');
const logger = require('../utils/logger');

/**
 * Audit Auto-Logging Middleware
 *
 * Safety-net middleware that logs every mutating request (POST/PUT/PATCH/DELETE)
 * that returns a 2xx response. This runs AFTER controllers respond, so it
 * NEVER blocks or delays the API response.
 *
 * Placement: Mount AFTER authenticate middleware so req.user is populated.
 * Explicit calls in controllers take higher precedence for detailed before/after diffs.
 * This is the universal fallback to ensure nothing slips through unlogged.
 */
const auditMiddleware = (req, res, next) => {
    // Only intercept write operations
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        return next();
    }

    // Wrap res.json to fire after the response is sent
    const originalJson = res.json.bind(res);

    res.json = function (body) {
        // Call original response immediately — never delay the response
        const result = originalJson(body);

        // Fire audit log asynchronously AFTER response is sent
        setImmediate(() => {
            try {
                const statusCode = res.statusCode;
                // Only log successful mutations
                if (statusCode >= 200 && statusCode < 300) {
                    const entityType = auditLogger.constructor.inferEntityType
                        ? auditLogger.constructor.inferEntityType(req.path)
                        : auditLogger.constructor.name === 'AuditLogger' ? 'General' : 'General'; // Safe fallback

                    const action = getActionFromRequest(req);

                    // Skip if this is an audit route (avoid self-logging loops)
                    if (req.path.includes('/audit')) return;

                    auditLogger.logAsync({
                        entity_type: entityType,
                        entity_id: extractEntityId(req, body),
                        action,
                        user_id: req.user?.id || null,
                        metadata: {
                            path: req.path,
                            method: req.method,
                            ip_address: req.ip || req.connection?.remoteAddress,
                            user_email: req.user?.email,
                            user_role: req.user?.role,
                            user_agent: req.headers['user-agent'],
                            source: 'auto_middleware'
                        }
                    });
                }
            } catch (err) {
                logger.error('[AuditMiddleware] Failed to log request:', err.message);
            }
        });

        return result;
    };

    next();
};

/** Infer action from request method and path */
function getActionFromRequest(req) {
    const path = req.path.toLowerCase();
    const method = req.method;

    // Special cases take precedence over generic method mapping
    if (path.includes('/acknowledge')) return 'acknowledge';
    if (path.includes('/resolve')) return 'resolve';
    if (path.includes('/checkout')) return 'checkout';
    if (path.includes('/login')) return 'login';
    if (path.includes('/register')) return 'register';
    if (path.includes('/logout')) return 'logout';
    if (path.includes('/password-reset') || path.includes('/reset-password')) return 'password_reset';
    if (path.includes('/export')) return 'export';
    if (path.includes('/status')) return 'status_change';
    if (path.includes('/assign')) return 'update';
    if (path.includes('/query') || path.includes('/ask')) return 'ai_query';

    // Generic method → action
    switch (method) {
        case 'POST': return 'create';
        case 'PUT':
        case 'PATCH': return 'update';
        case 'DELETE': return 'delete';
        default: return 'read';
    }
}

/** Extract entity ID from request params or response body */
function extractEntityId(req, body) {
    // Try route params first (most reliable)
    if (req.params?.id) return req.params.id.toString();
    if (req.params?.userId) return req.params.userId.toString();
    if (req.params?.alertId) return req.params.alertId.toString();

    // Try response body for freshly created entities
    try {
        const data = body?.data;
        if (data) {
            return (
                data.id ||
                data.order_id ||
                data.employee_id ||
                data.alert_id ||
                data.shipment_id ||
                data.cart_id ||
                data.user_id ||
                data.inventory_id ||
                data.risk_id ||
                null
            )?.toString() || null;
        }
    } catch (_) { }

    return null;
}

module.exports = auditMiddleware;
