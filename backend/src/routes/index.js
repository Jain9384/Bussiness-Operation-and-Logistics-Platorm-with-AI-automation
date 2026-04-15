// =====================================================
// EXPRESS.JS ROUTES - COMPLETE API ENDPOINTS
// =====================================================

const express = require('express');
const router = express.Router();

// Import controllers
const {
    userController,
    employeeController,
    orderController,
    eventController,
    silentRiskController,
    alertController,
    dailySummaryController,
    supplierController,
    mlController
} = require('../controllers');

// =====================================================
// 0. AUTH ROUTES (Preserved from existing structure)
// =====================================================
// Importing existing auth routes to ensure login functionality persists
try {
    const authRoutes = require('./auth');
    router.use('/auth', authRoutes);
} catch (error) {
    console.warn('Auth routes not found, skipping /auth mount');
}

// Import logistics data routes
const trackingRoutes = require('./trackingRoutes');
const shipmentRoutes = require('./shipmentRoutes');
const orderDataRoutes = require('./orderDataRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const inventoryRoutes = require('./inventoryRoutes');
const cartRoutes = require('./cartRoutes');
const notificationRoutes = require('./notificationRoutes');
const auditRoutes = require('./auditRoutes');
const orderLifecycleRoutes = require('./orderLifecycle');
const analyticsRoutes = require('./analyticsRoutes');
const revenueStrategyRoutes = require('./revenueStrategyRoutes');
const revenueRoutes = require('./revenueRoutes');
const predictionRoutes = require('./predictionRoutes');
const riskRoutes = require('./riskRoutes');
const customerNotificationRoutes = require('./customerNotificationRoutes');
const productRiskRoutes = require('./productRiskRoutes');
const sessionRoutes = require('./sessionRoutes');
const unifiedRiskRoutes = require('./unifiedRisks');
const commandCenterRoutes = require('./commandCenterRoutes');
const supplierRoutes = require('./supplierRoutes');
const mlRoutes = require('./mlRoutes');
const forecastRoutes = require('./forecastRoutes');
const metricsRoutes = require('./metricsRoutes');

// New enhanced routes
const aiInsightsRoutes = require('./aiInsightsRoutes');
const userManagementRoutes = require('./userManagementRoutes');
const chatRoutes = require('./chatRoutes'); // New chat history route - ENABLED
console.log('DEBUG: Loading advancedAIRoutes...');
const advancedAIRoutes = require('./advancedAI'); // Advanced AI assistant routes
const aiActionRoutes = require('./aiActionRoutes'); // AI Action routes (order creation)
const customerRoutes = require('./customerRoutes');
const logisticsRoutes = require('./logisticsRoutes');
const boqRoutes = require('./boqRoutes');
console.log('DEBUG: All enhanced routes loaded.');

// =====================================================
// 1. USER ROUTES
// =====================================================
const userRoutes = express.Router();

// POST /api/users - Create new user
userRoutes.post('/', userController.createUser);

// GET /api/users - Get all users
userRoutes.get('/', userController.getAllUsers);

// GET /api/users/:id - Get user by ID
userRoutes.get('/:id', userController.getUserById);

// PUT /api/users/:id - Update user
userRoutes.put('/:id', userController.updateUser);

// DELETE /api/users/:id - Deactivate user
userRoutes.delete('/:id', userController.deactivateUser);

// =====================================================
// 2. EMPLOYEE ROUTES
// =====================================================
// Import the enhanced employee routes from separate file
const employeeRoutes = require('./employees');


// =====================================================
// 3. ORDER ROUTES
// =====================================================
const orderRoutes = require('./orderRoutes');

// =====================================================
// 4. EVENT ROUTES
// =====================================================
const eventRoutes = express.Router();

// POST /api/events - Create new event
eventRoutes.post('/', eventController.createEvent);

// GET /api/events - Get all events (supports ?status=scheduled&event_type=delivery)
eventRoutes.get('/', eventController.getAllEvents);

// GET /api/events/:id - Get event by ID with assignments
eventRoutes.get('/:id', eventController.getEventById);

// PUT /api/events/:id - Update event
eventRoutes.put('/:id', eventController.updateEvent);

// DELETE /api/events/:id - Cancel event
eventRoutes.delete('/:id', eventController.cancelEvent);

// =====================================================
// 5. SILENT RISK ROUTES
// =====================================================
const silentRiskRoutes = express.Router();

// POST /api/silent-risks - Create new risk
silentRiskRoutes.post('/', silentRiskController.createRisk);

// GET /api/silent-risks - Get all risks (supports ?status=active&severity=high)
silentRiskRoutes.get('/', silentRiskController.getAllRisks);

// GET /api/silent-risks/:id - Get risk by ID
silentRiskRoutes.get('/:id', silentRiskController.getRiskById);

// PUT /api/silent-risks/:id - Update risk status
silentRiskRoutes.put('/:id', silentRiskController.updateRisk);

// =====================================================
// 6. ALERT ROUTES
// =====================================================
const alertRoutes = express.Router();

// POST /api/alerts - Create new alert
alertRoutes.post('/', alertController.createAlert);

// GET /api/alerts - Get all alerts (supports ?status=active&severity=critical)
alertRoutes.get('/', alertController.getAllAlerts);

// PUT /api/alerts/:id/acknowledge - Acknowledge alert
alertRoutes.put('/:id/acknowledge', alertController.acknowledgeAlert);

// PUT /api/alerts/:id/resolve - Resolve alert
alertRoutes.put('/:id/resolve', alertController.resolveAlert);

// POST /api/alerts/:id/actions - Log alert action
alertRoutes.post('/:id/actions', alertController.logAlertAction);

// =====================================================
// 7. DAILY SUMMARY ROUTES
// =====================================================
const dailySummaryRoutes = express.Router();

// POST /api/daily-summaries - Generate daily summary
dailySummaryRoutes.post('/', dailySummaryController.generateSummary);

// GET /api/daily-summaries - Get all summaries (supports ?start_date=2026-01-01&limit=7)
dailySummaryRoutes.get('/', dailySummaryController.getAllSummaries);

// GET /api/daily-summaries/:date - Get summary by date
dailySummaryRoutes.get('/:date', dailySummaryController.getSummaryByDate);

// GET /api/dashboard - Get dashboard overview
dailySummaryRoutes.get('/dashboard/overview', dailySummaryController.getDashboardOverview);

// =====================================================
// REGISTER ALL ROUTES
// =====================================================
router.use('/ai', advancedAIRoutes); // Advanced AI assistant route
router.use('/ai', aiInsightsRoutes); // AI insights route
router.use('/ai', aiActionRoutes); // AI action routes (order creation, inventory fetch)
router.use('/chat', chatRoutes); // Enabled chat history route
router.use('/users', userRoutes);
router.use('/user-management', userManagementRoutes); // New admin route
router.use('/employees', employeeRoutes);
// Register specific routes before generic ones to prevent shadowing
router.use('/orders/lifecycle', orderLifecycleRoutes);
router.use('/orders', orderRoutes);
router.use('/events', eventRoutes);
router.use('/silent-risks', silentRiskRoutes);
router.use('/alerts', alertRoutes);
router.use('/daily-summaries', dailySummaryRoutes);
router.use('/tracking', trackingRoutes);
router.use('/shipments', shipmentRoutes);
const realtimeDashboardRoutes = require('./realtimeDashboardRoutes');
router.use('/dashboard', realtimeDashboardRoutes);
router.use('/dashboard', dashboardRoutes); // Keep existing for compatibility
router.use('/inventory', inventoryRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/risks', riskRoutes);
router.use('/cart', cartRoutes);
router.use('/revenue', revenueRoutes);
router.use('/unified-risks', unifiedRiskRoutes);
router.use('/command-center', commandCenterRoutes);
router.use('/analytics/revenue-strategy', revenueStrategyRoutes);
router.use('/notifications', notificationRoutes);
router.use('/customer-notifications', customerNotificationRoutes);
router.use('/audit', auditRoutes);
router.use('/products', productRiskRoutes);
router.use('/sessions', sessionRoutes);
router.use('/customers', customerRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/logistics', logisticsRoutes);
router.use('/ml', mlRoutes);
router.use('/boq', boqRoutes);
router.use('/forecast', forecastRoutes);
router.use('/metrics', metricsRoutes);


module.exports = router;
