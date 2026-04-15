const auditLogger = require('../services/auditLogger');
const { AuditLog } = require('../models');
const logger = require('../utils/logger');

/**
 * Audit Controller
 * API endpoints for audit log access and compliance reporting
 * 
 * Note: No UPDATE or DELETE endpoints (append-only enforcement)
 */

/**
 * GET /api/audit/logs
 * Search audit logs with filters
 */
exports.searchLogs = async (req, res) => {
    try {
        const filters = {
            domain: req.query.domain || req.query.entity_type,
            search: req.query.search || req.query.q,
            limit: parseInt(req.query.limit) || 50,
            offset: parseInt(req.query.offset) || 0
        };

        const logs = await auditLogger.search(filters);

        res.json({
            success: true,
            data: logs,
            count: logs.length,
            filters
        });
    } catch (error) {
        logger.error('Audit: Search failed:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/audit/entity/:type/:id
 * Get complete change history for an entity
 */
exports.getEntityHistory = async (req, res) => {
    try {
        const { type, id } = req.params;

        const history = await auditLogger.getEntityHistory(type, id);

        res.json({
            success: true,
            data: history,
            entity: { type, id },
            count: history.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/audit/user/:userId
 * Get user activity log
 */
exports.getUserActivity = async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 100;

        const activity = await auditLogger.getUserActivity(parseInt(userId), limit);

        res.json({
            success: true,
            data: activity,
            user_id: userId,
            count: activity.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/audit/compliance-report
 * Generate compliance report for date range
 */
/**
 * GET /api/audit/compliance-report
 * Generate compliance report for date range
 */
exports.getComplianceReport = async (req, res) => {
    try {
        const { start_date, end_date, entity_types, format = 'json' } = req.query;

        if (!start_date || !end_date) {
            return res.status(400).json({
                success: false,
                error: 'start_date and end_date are required'
            });
        }

        const entityTypesArray = entity_types ? entity_types.split(',') : [];

        const report = await auditLogger.generateComplianceReport(
            start_date,
            end_date,
            entityTypesArray
        );

        // PDF Export
        if (format === 'pdf') {
            const PDFDocument = require('pdfkit');
            const doc = new PDFDocument();

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="compliance-report-${Date.now()}.pdf"`);

            doc.pipe(res);

            // Title
            doc.fontSize(20).text('Audit Compliance Report', { align: 'center' });
            doc.moveDown();

            // Period
            doc.fontSize(12).text(`Period: ${start_date} to ${end_date}`);
            doc.text(`Generated: ${new Date().toLocaleString()}`);
            doc.moveDown();

            // Summary
            doc.fontSize(14).text('Summary', { underline: true });
            doc.fontSize(12).text(`Total Events: ${report.total_events}`);
            Object.entries(report.summary).forEach(([key, count]) => {
                doc.text(`${key}: ${count}`);
            });
            doc.moveDown();

            // Logs
            doc.fontSize(14).text('Detailed Logs', { underline: true });
            doc.moveDown();

            report.logs.forEach(log => {
                doc.fontSize(10).text(`[${new Date(log.timestamp).toLocaleString()}] ${log.action.toUpperCase()} - ${log.entity}`);
                doc.fontSize(8).text(`User: ${log.user}`);
                doc.text(`Reason: ${log.reason}`);

                if (log.changes && log.changes.changed_fields && log.changes.changed_fields.length > 0) {
                    doc.text(`Changes: ${log.changes.changed_fields.join(', ')}`);
                }

                doc.moveDown(0.5);
            });

            doc.end();
            return;
        }

        // CSV Export
        if (format === 'csv') {
            const csv = convertToCSV(report.logs);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="compliance-report-${Date.now()}.csv"`);
            return res.send(csv);
        }

        res.json({
            success: true,
            data: report
        });
    } catch (error) {
        // Only modify headers if they haven't been sent
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        } else {
            console.error('Error generating report:', error);
        }
    }
};

/**
 * GET /api/audit/stats
 * Get audit statistics
 */
exports.getStats = async (req, res) => {
    try {
        const stats = await auditLogger.getStats();

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        logger.error('Audit: Stats failed:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/audit/retention/expiring
 * Get logs expiring soon (admin only)
 */
exports.getExpiringLogs = async (req, res) => {
    try {
        // Check admin permission
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Admin access required'
            });
        }

        const days = parseInt(req.query.days) || 30;
        const logs = await auditLogger.getExpiringLogs(days);

        res.json({
            success: true,
            data: logs,
            count: logs.length,
            days_until_expiration: days
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Helper: Convert logs to CSV
 */
function convertToCSV(logs) {
    if (logs.length === 0) return '';

    const headers = ['Audit ID', 'Timestamp', 'Entity', 'Action', 'User', 'Reason', 'IP Address', 'Retention Expires'];
    const rows = logs.map(log => [
        log.audit_id,
        log.timestamp,
        log.entity,
        log.action,
        log.user,
        log.reason,
        log.ip_address || '',
        log.retention_expires || ''
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
}

module.exports = exports;
