const sessionService = require('../services/sessionService');
const logger = require('../utils/logger');

/**
 * Session Controller
 * Handles API requests for user session tracking and analytics
 */

/**
 * GET /api/sessions/active
 * Get all currently active sessions
 */
exports.getActiveSessions = async (req, res, next) => {
    try {
        const sessions = await sessionService.getActiveSessions();

        res.json({
            success: true,
            data: sessions,
            count: sessions.length
        });
    } catch (error) {
        logger.error('Error fetching active sessions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch active sessions',
            error: error.message
        });
    }
};

/**
 * GET /api/sessions/analytics
 * Get session analytics and statistics
 */
exports.getSessionAnalytics = async (req, res, next) => {
    try {
        const { days } = req.query;
        const analytics = await sessionService.getSessionAnalytics({ days: parseInt(days) || 7 });

        res.json({
            success: true,
            data: analytics
        });
    } catch (error) {
        logger.error('Error fetching session analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch session analytics',
            error: error.message
        });
    }
};

/**
 * GET /api/sessions/history
 * Get session history with pagination
 */
exports.getSessionHistory = async (req, res, next) => {
    try {
        const { page, limit, user_id } = req.query;

        const result = await sessionService.getSessionHistory({
            page: parseInt(page) || 1,
            limit: parseInt(limit) || 20,
            userId: user_id ? parseInt(user_id) : null
        });

        res.json({
            success: true,
            data: result.sessions,
            pagination: result.pagination
        });
    } catch (error) {
        logger.error('Error fetching session history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch session history',
            error: error.message
        });
    }
};

/**
 * POST /api/sessions/logout
 * Close a specific session
 */
exports.logoutSession = async (req, res, next) => {
    try {
        const { session_id } = req.body;
        const userId = req.user?.user_id;

        if (!session_id && !userId) {
            return res.status(400).json({
                success: false,
                message: 'Session ID or user authentication required'
            });
        }

        let closedCount = 0;

        if (session_id) {
            // Close specific session
            await sessionService.closeSession(session_id);
            closedCount = 1;
        } else if (userId) {
            // Close all active sessions for user
            closedCount = await sessionService.closeUserSessions(userId);
        }

        res.json({
            success: true,
            message: `Successfully closed ${closedCount} session(s)`,
            closed_count: closedCount
        });
    } catch (error) {
        logger.error('Error closing session:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to close session',
            error: error.message
        });
    }
};

/**
 * POST /api/sessions/cleanup
 * Clean up stale sessions (admin only)
 */
exports.cleanupStaleSessions = async (req, res, next) => {
    try {
        const cleanedCount = await sessionService.cleanupStaleSessions();

        res.json({
            success: true,
            message: `Cleaned up ${cleanedCount} stale session(s)`,
            cleaned_count: cleanedCount
        });
    } catch (error) {
        logger.error('Error cleaning up sessions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clean up sessions',
            error: error.message
        });
    }
};

module.exports = exports;
