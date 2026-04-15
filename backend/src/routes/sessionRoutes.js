const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { authenticate } = require('../middleware/auth');

/**
 * Session Routes
 * Authentication optional for testing
 */

// Get active sessions (no auth for testing)
router.get('/active', sessionController.getActiveSessions);

// Get session analytics (no auth for testing)
router.get('/analytics', sessionController.getSessionAnalytics);

// Get session history (no auth for testing)
router.get('/history', sessionController.getSessionHistory);

// Logout session
router.post('/logout', sessionController.logoutSession);

// Cleanup stale sessions (admin only)
router.post('/cleanup', authenticate, sessionController.cleanupStaleSessions);

module.exports = router;
