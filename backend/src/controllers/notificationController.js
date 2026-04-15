const { Notification, NotificationPreference } = require('../models');
const { Op } = require('sequelize');
const notificationService = require('../services/notificationService');
const notificationTriggers = require('../services/notificationTriggers');

/**
 * Notification Controller
 * API endpoints for notification management
 */

/**
 * GET /api/notifications
 * Get user notifications with filtering
 */
exports.getNotifications = async (req, res) => {
    try {
        if (!req.user || !req.user.user_id) {
            return res.json({ success: true, data: [], count: 0 });
        }
        const userId = req.user.user_id;
        const { category, priority, unread_only, limit = 50, offset = 0 } = req.query;

        const where = { user_id: userId, archived_at: null };

        if (category) where.category = category;
        if (priority) where.priority = priority;
        if (unread_only === 'true') where.read_at = null;

        const notifications = await Notification.findAll({
            where,
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: notifications,
            count: notifications.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/notifications/unread-count
 * Get unread notification count
 */
exports.getUnreadCount = async (req, res) => {
    try {
        if (!req.user || !req.user.user_id) {
            return res.json({ success: true, count: 0 });
        }
        const userId = req.user.user_id;

        const count = await Notification.count({
            where: {
                user_id: userId,
                read_at: null,
                archived_at: null
            }
        });

        res.json({
            success: true,
            count
        });
    } catch (error) {
        console.error('Error in getUnreadCount:', error);
        try {
            const fs = require('fs');
            fs.appendFileSync('error_log.txt', `UnreadCount Error: ${error.message}\nStack: ${error.stack}\n`);
        } catch (e) { }

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * POST /api/notifications/:id/read
 * Mark notification as read
 */
exports.markAsRead = async (req, res) => {
    try {
        const notification = await notificationService.markAsRead(req.params.id);

        res.json({
            success: true,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * POST /api/notifications/:id/acknowledge
 * Acknowledge notification
 */
exports.acknowledgeNotification = async (req, res) => {
    try {
        const notification = await notificationService.acknowledgeNotification(
            req.params.id,
            req.user.user_id
        );

        res.json({
            success: true,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * POST /api/notifications/:id/archive
 * Archive notification
 */
exports.archiveNotification = async (req, res) => {
    try {
        const notification = await notificationService.archiveNotification(req.params.id);

        res.json({
            success: true,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * POST /api/notifications/bulk-read
 * Bulk mark as read
 */
exports.bulkMarkAsRead = async (req, res) => {
    try {
        const { notification_ids } = req.body;

        if (!Array.isArray(notification_ids)) {
            return res.status(400).json({
                success: false,
                error: 'notification_ids must be an array'
            });
        }

        await notificationService.bulkMarkAsRead(req.user.user_id, notification_ids);

        res.json({
            success: true,
            message: `${notification_ids.length} notifications marked as read`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * GET /api/notifications/preferences
 * Get user notification preferences
 */
exports.getPreferences = async (req, res) => {
    try {
        let preferences = await NotificationPreference.findOne({
            where: { user_id: req.user.user_id }
        });

        // Create default if not exist
        if (!preferences) {
            const roleDefaults = NotificationPreference.getRoleDefaults(req.user.role);
            preferences = await NotificationPreference.create({
                user_id: req.user.user_id,
                preferences: roleDefaults
            });
        }

        res.json({
            success: true,
            data: preferences
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * PUT /api/notifications/preferences
 * Update notification preferences
 */
exports.updatePreferences = async (req, res) => {
    try {
        const { preferences, quiet_hours_start, quiet_hours_end } = req.body;

        let userPrefs = await NotificationPreference.findOne({
            where: { user_id: req.user.user_id }
        });

        if (!userPrefs) {
            userPrefs = await NotificationPreference.create({
                user_id: req.user.user_id,
                preferences: preferences || NotificationPreference.getRoleDefaults(req.user.role)
            });
        } else {
            await userPrefs.update({
                preferences: preferences || userPrefs.preferences,
                quiet_hours_start,
                quiet_hours_end
            });
        }

        res.json({
            success: true,
            data: userPrefs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * POST /api/notifications/trigger-check
 * Manually trigger notification checks (admin only)
 */
exports.triggerCheck = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Admin access required'
            });
        }

        const results = await notificationTriggers.runAllChecks();

        res.json({
            success: true,
            data: results,
            message: 'Notification checks completed'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

module.exports = exports;
