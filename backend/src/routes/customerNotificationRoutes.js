const express = require('express');
const router = express.Router();
const customerNotificationController = require('../controllers/customerNotificationController');
const { authenticate } = require('../middleware/auth');

/**
 * Customer Notification Routes
 * All routes require authentication
 */

// Send order confirmation
router.post(
    '/order-confirmation',
    authenticate,
    customerNotificationController.sendOrderConfirmation
);

// Send billing notification
router.post(
    '/billing',
    authenticate,
    customerNotificationController.sendBillingNotification
);

// Send cart abandonment reminder
router.post(
    '/cart-abandonment',
    authenticate,
    customerNotificationController.sendCartAbandonmentReminder
);

// Send promotional campaign
router.post(
    '/promotional',
    authenticate,
    customerNotificationController.sendPromotionalCampaign
);

// Send delivery update
router.post(
    '/delivery-update',
    authenticate,
    customerNotificationController.sendDeliveryUpdate
);

// Verify SMTP connection status
router.get(
    '/smtp-verify',
    authenticate,
    customerNotificationController.verifySMTP
);

// Send a test email (for admin diagnostics)
router.post(
    '/smtp-test',
    authenticate,
    customerNotificationController.sendTestEmail
);

module.exports = router;
