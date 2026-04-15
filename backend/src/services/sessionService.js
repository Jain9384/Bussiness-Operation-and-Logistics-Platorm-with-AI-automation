const UserSession = require('../models/UserSession');
const { User } = require('../models');
const { parseUserAgent, getClientIP } = require('../utils/deviceDetector');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Session Service
 * Handles user session tracking and analytics
 */

/**
 * Create a new session when user logs in
 * @param {number} userId - User ID
 * @param {object} req - Express request object
 * @returns {Promise<object>} Created session
 */
const createSession = async (userId, req) => {
    try {
        const userAgent = req.headers['user-agent'] || '';
        const deviceInfo = parseUserAgent(userAgent);
        const ipAddress = getClientIP(req);

        const session = await UserSession.create({
            user_id: userId,
            login_at: new Date(),
            ip_address: ipAddress,
            user_agent: userAgent,
            device_type: deviceInfo.device_type,
            browser: deviceInfo.browser,
            os: deviceInfo.os,
            is_active: true
        });

        logger.info(`Session created for user ${userId}`, {
            session_id: session.id,
            ip: ipAddress,
            device: deviceInfo.device_type
        });

        return session;
    } catch (error) {
        logger.error('Error creating session:', error);
        throw error;
    }
};

/**
 * Close a session when user logs out
 * @param {string} sessionId - Session ID
 * @returns {Promise<object>} Updated session
 */
const closeSession = async (sessionId) => {
    try {
        const session = await UserSession.findByPk(sessionId);

        if (!session) {
            throw new Error('Session not found');
        }

        const logoutTime = new Date();
        const duration = Math.floor((logoutTime - session.login_at) / 1000); // Duration in seconds

        session.logout_at = logoutTime;
        session.session_duration = duration;
        session.is_active = false;
        await session.save();

        logger.info(`Session closed for user ${session.user_id}`, {
            session_id: sessionId,
            duration: `${Math.floor(duration / 60)}m ${duration % 60}s`
        });

        return session;
    } catch (error) {
        logger.error('Error closing session:', error);
        throw error;
    }
};

/**
 * Close session by user ID (for logout without session ID)
 * @param {number} userId - User ID
 * @returns {Promise<number>} Number of sessions closed
 */
const closeUserSessions = async (userId) => {
    try {
        const logoutTime = new Date();

        const activeSessions = await UserSession.findAll({
            where: {
                user_id: userId,
                is_active: true
            }
        });

        for (const session of activeSessions) {
            const duration = Math.floor((logoutTime - session.login_at) / 1000);
            session.logout_at = logoutTime;
            session.session_duration = duration;
            session.is_active = false;
            await session.save();
        }

        logger.info(`Closed ${activeSessions.length} active sessions for user ${userId}`);
        return activeSessions.length;
    } catch (error) {
        logger.error('Error closing user sessions:', error);
        throw error;
    }
};

/**
 * Get all currently active sessions
 * @returns {Promise<array>} Active sessions with user info
 */
const getActiveSessions = async () => {
    try {
        const sessions = await UserSession.findAll({
            where: {
                is_active: true
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'full_name', 'role']
            }],
            order: [['login_at', 'DESC']],
            limit: 100
        });

        return sessions;
    } catch (error) {
        logger.error('Error fetching active sessions:', error);
        throw error;
    }
};

/**
 * Get session analytics
 * @param {object} options - Query options
 * @returns {Promise<object>} Analytics data
 */
const getSessionAnalytics = async (options = {}) => {
    try {
        const { days = 7 } = options;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get total sessions in period
        const totalSessions = await UserSession.count({
            where: {
                login_at: {
                    [Op.gte]: startDate
                }
            }
        });

        // Get active sessions count
        const activeSessions = await UserSession.count({
            where: {
                is_active: true
            }
        });

        // Get unique users in period
        const uniqueUsers = await UserSession.count({
            distinct: true,
            col: 'user_id',
            where: {
                login_at: {
                    [Op.gte]: startDate
                }
            }
        });

        // Get average session duration
        const sessions = await UserSession.findAll({
            where: {
                login_at: {
                    [Op.gte]: startDate
                },
                session_duration: {
                    [Op.not]: null
                }
            },
            attributes: ['session_duration']
        });

        const avgDuration = sessions.length > 0
            ? Math.floor(sessions.reduce((sum, s) => sum + s.session_duration, 0) / sessions.length)
            : 0;

        // Get sessions by device type
        const deviceBreakdown = await UserSession.findAll({
            where: {
                login_at: {
                    [Op.gte]: startDate
                }
            },
            attributes: [
                'device_type',
                [UserSession.sequelize.fn('COUNT', UserSession.sequelize.col('id')), 'count']
            ],
            group: ['device_type']
        });

        // Get daily session counts
        const dailySessions = await UserSession.findAll({
            where: {
                login_at: {
                    [Op.gte]: startDate
                }
            },
            attributes: [
                [UserSession.sequelize.fn('DATE', UserSession.sequelize.col('login_at')), 'date'],
                [UserSession.sequelize.fn('COUNT', UserSession.sequelize.col('id')), 'count']
            ],
            group: [UserSession.sequelize.fn('DATE', UserSession.sequelize.col('login_at'))],
            order: [[UserSession.sequelize.fn('DATE', UserSession.sequelize.col('login_at')), 'ASC']]
        });

        return {
            total_sessions: totalSessions,
            active_sessions: activeSessions,
            unique_users: uniqueUsers,
            avg_session_duration: avgDuration,
            device_breakdown: deviceBreakdown.map(d => ({
                device_type: d.device_type || 'unknown',
                count: parseInt(d.dataValues.count)
            })),
            daily_sessions: dailySessions.map(d => ({
                date: d.dataValues.date,
                count: parseInt(d.dataValues.count)
            })),
            period_days: days
        };
    } catch (error) {
        logger.error('Error fetching session analytics:', error);
        throw error;
    }
};

/**
 * Get session history with pagination
 * @param {object} options - Query options
 * @returns {Promise<object>} Paginated sessions
 */
const getSessionHistory = async (options = {}) => {
    try {
        const { page = 1, limit = 20, userId = null } = options;
        const offset = (page - 1) * limit;

        const where = {};
        if (userId) {
            where.user_id = userId;
        }

        const { count, rows: sessions } = await UserSession.findAndCountAll({
            where,
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'full_name', 'role']
            }],
            order: [['login_at', 'DESC']],
            limit,
            offset
        });

        return {
            sessions,
            pagination: {
                total: count,
                page,
                limit,
                pages: Math.ceil(count / limit)
            }
        };
    } catch (error) {
        logger.error('Error fetching session history:', error);
        throw error;
    }
};

/**
 * Clean up stale sessions (auto-close sessions older than 24 hours)
 * @returns {Promise<number>} Number of sessions cleaned up
 */
const cleanupStaleSessions = async () => {
    try {
        const staleThreshold = new Date();
        staleThreshold.setHours(staleThreshold.getHours() - 24);

        const staleSessions = await UserSession.findAll({
            where: {
                is_active: true,
                login_at: {
                    [Op.lt]: staleThreshold
                }
            }
        });

        const logoutTime = new Date();
        for (const session of staleSessions) {
            const duration = Math.floor((logoutTime - session.login_at) / 1000);
            session.logout_at = logoutTime;
            session.session_duration = duration;
            session.is_active = false;
            await session.save();
        }

        logger.info(`Cleaned up ${staleSessions.length} stale sessions`);
        return staleSessions.length;
    } catch (error) {
        logger.error('Error cleaning up stale sessions:', error);
        throw error;
    }
};

module.exports = {
    createSession,
    closeSession,
    closeUserSessions,
    getActiveSessions,
    getSessionAnalytics,
    getSessionHistory,
    cleanupStaleSessions
};
