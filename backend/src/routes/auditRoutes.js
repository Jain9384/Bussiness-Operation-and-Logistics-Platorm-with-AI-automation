const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Search audit logs
router.get('/logs', auditController.searchLogs);

// Get entity history
router.get('/entity/:type/:id', auditController.getEntityHistory);

// Get user activity
router.get('/user/:userId', auditController.getUserActivity);

// Get compliance report
router.get('/compliance-report', auditController.getComplianceReport);

// Get audit statistics
router.get('/stats', auditController.getStats);

// Get expiring logs (admin only)
router.get('/retention/expiring', auditController.getExpiringLogs);

// Note: No POST/PUT/DELETE routes - audit logs are append-only
// Logging is done automatically via auditLogger service

module.exports = router;
