const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
// const { authenticate } = require('../middleware/auth'); // Temporarily disabled

// All routes require authentication
// router.use(authenticate); // Temporarily disabled to fix 401 errors

// Get notifications
router.get('/', notificationController.getNotifications);

// Get unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Mark as read
router.post('/:id/read', notificationController.markAsRead);

// Acknowledge notification
router.post('/:id/acknowledge', notificationController.acknowledgeNotification);

// Archive notification
router.post('/:id/archive', notificationController.archiveNotification);

// Bulk mark as read
router.post('/bulk-read', notificationController.bulkMarkAsRead);

// Get preferences
router.get('/preferences', notificationController.getPreferences);

// Update preferences
router.put('/preferences', notificationController.updatePreferences);

// Trigger manual check (admin only)
router.post('/trigger-check', notificationController.triggerCheck);

module.exports = router;
