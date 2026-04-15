// =====================================================
// SERVER INDEX.JS - MAIN APPLICATION FILE
// =====================================================


require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

// Initialize Database early
const database = require('./config/database');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5002;

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(helmet());
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
    if (origin === allowedOrigin) return callback(null, true);
    callback(null, true); // Allow all in dev for now
  },
  credentials: true
}));

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// =====================================================
// STARTUP SEQUENCE
// =====================================================

database.initialize({ alter: false }).then(async () => {
  console.log('Database initialized successfully. Loading routes and services...');

  // =====================================================
  // 2. SELF-HEALING DIAGNOSTIC (MANDATORY RESTORE)
  // =====================================================
  const selfHealingService = require('./services/selfHealingService');
  await selfHealingService.repairAndSynchronize();

  // 1. Load Routes
  try {
    console.log('DEBUG: Requiring routes...');
    const routes = require('./routes');
    console.log('DEBUG: Requiring auditMiddleware...');
    const auditMiddleware = require('./middleware/auditMiddleware');

    // API Routes (audit middleware runs on all /api writes)
    app.use('/api', auditMiddleware);
    app.use('/api', routes);
    console.log('DEBUG: Routes configured.');
  } catch (routeError) {
    console.error('CRITICAL: Failed to load routes or middleware:', routeError);
    process.exit(1);
  }

  // Health check
  app.get('/health', (req, res) => res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() }));

  // Root endpoint
  app.get('/', (req, res) => res.json({ message: 'Logistics Platform API', version: '1.0.0' }));

  // 404 Handler
  app.use((req, res, next) => {
    const { NotFoundError } = require('./utils/errors');
    next(new NotFoundError(`Route ${req.originalUrl}`));
  });

  // Global Error Handler
  app.use((err, req, res, next) => {
    const logger = require('./utils/logger');
    
    // Log error
    logger.error('API Error:', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      userId: req.user?.id
    });

    // Default status code and error code
    let statusCode = err.statusCode || 500;
    let errorCode = err.errorCode || 'INTERNAL_ERROR';
    let message = err.message || 'Internal Server Error';
    let errors = err.errors || null;

    // Handle Sequelize errors
    if (err.name === 'SequelizeValidationError') {
      statusCode = 422;
      errorCode = 'VALIDATION_ERROR';
      errors = err.errors.map(e => ({ field: e.path, message: e.message }));
    } else if (err.name === 'SequelizeUniqueConstraintError') {
      statusCode = 409;
      errorCode = 'CONFLICT';
      message = 'Duplicate entry found';
    }

    res.status(statusCode).json({
      success: false,
      error: {
        message,
        errorCode,
        errors,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
      }
    });
  });

  // 2. Start Server
  console.log('DEBUG: Starting app.listen...');
  const server = app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║   🚚  LOGISTICS PLATFORM API SERVER STARTED           ║
║   Port: ${PORT}                                      ║
╚═══════════════════════════════════════════════════════╝
    `);

    // 3. Initialize Services (WebSockets, Workers)
    try {
      const { setupWebSocket } = require('./websocket');
      setupWebSocket(server);

      if (process.env.NODE_ENV !== 'test') {
        require('./metrics/performanceMonitor').startMonitoring();
        require('./workers/riskMonitor').startRiskMonitoring();
        require('./workers/riskWorker').startRiskWorker();
        const embeddingSync = require('./services/embeddingSync');
        embeddingSync.startProcessing(30); // Process every 30 seconds
        const logger = require('./utils/logger');
        logger.info('Background workers and Embedding Sync initialized automatically');
      }
      
      const { setupScheduledTasks } = require('./scheduled-tasks');
      const { setupRiskCron } = require('./jobs/riskCron');
      const riskDetectionService = require('./services/riskDetectionService');
      
      setupScheduledTasks();
      setupRiskCron();
      console.log('DEBUG: Background workers started.');
    } catch (serviceErr) {
      console.error('ERROR: Failed to initialize background services:', serviceErr.message);
    }

    // Run initial bulk sync for Low Stock -> Risk Module mapping
    try {
        const { scanAndCreateLowStockRisks } = require('./services/lowStockRiskService');
        const enterpriseCopilot = require('./services/enterpriseCopilot');

        // 🛡️ AI Startup Guard: Validate Access before proceeding to full mission-critical state
        enterpriseCopilot.validateAIAccess()
          .then(ok => {
            if (!ok) {
              console.warn('⚠️ AI Access initialization failed. System will operate with basic logic only.');
            }
          })
          .catch(err => console.error('CRITICAL: AI Startup Guard failed:', err.message));

        scanAndCreateLowStockRisks()
          .then(() => console.log('DEBUG: Initial Low Stock Risk Sync completed successfully.'))
          .catch(err => console.error('CRITICAL: Initial Low Stock Risk Sync failed:', err.message));
    } catch (startupErr) {
        console.error('ERROR: Startup data sync failed:', startupErr.message);
    }
  });

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });

}).catch(err => {
  console.error('CRITICAL: Database initialization failed:', err);
  process.exit(1);
});

module.exports = app;