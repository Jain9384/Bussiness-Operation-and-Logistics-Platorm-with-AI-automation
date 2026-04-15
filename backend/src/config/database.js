const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'logistics_platform',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: console.log,
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

const models = {};

// 0. Core/Support
models.User = require('../models/User').init(sequelize);
models.UserLoginLog = require('../models/UserLoginLog').init(sequelize);
models.UserSession = require('../models/UserSession').init(sequelize);
models.Customer = require('../models/Customer').init(sequelize);
models.Supplier = require('../models/Supplier').init(sequelize);

// 1. Inventory
models.Inventory = require('../models/Inventory').init(sequelize);
models.InventoryAsset = require('../models/InventoryAsset').init(sequelize);
models.StockMovement = require('../models/StockMovement').init(sequelize);

// 2. Orders
models.Order = require('../models/Order').init(sequelize);
models.OrderItem = require('../models/OrderItem').init(sequelize);
models.OrderPipeline = require('../models/OrderPipeline').init(sequelize);
models.OrderData = require('../models/OrderData').init(sequelize); // Added model for Logistics Dashboard support

// 3. Employee
models.Employee = require('../models/Employee').init(sequelize);
models.EmployeeAttendance = require('../models/EmployeeAttendance').init(sequelize);
models.EmployeePerformance = require('../models/EmployeePerformance').init(sequelize);

// 4. Risk
models.Risk = require('../models/Risk').init(sequelize);
models.ProductRiskAssessment = require('../models/ProductRiskAssessment').init(sequelize);
models.RealTimeAlert = require('../models/RealTimeAlert').init(sequelize);
models.AnomalyDetection = require('../models/AnomalyDetection').init(sequelize);
models.RiskTelemetry = require('../models/RiskTelemetry').init(sequelize);
models.SilentRisk = require('../models/SilentRisk').init(sequelize);
models.Alert = require('../models/Alert').init(sequelize);

// 5. Analytics
models.WeeklySalesAnalytics = require('../models/WeeklySalesAnalytics').init(sequelize);
models.AnalyticsSnapshot = require('../models/AnalyticsSnapshot').init(sequelize);

// 5a. Performance & Monitoring (Dashboard support)
models.LogisticsPerformance = require('../models/LogisticsPerformance').init(sequelize);
models.StockMonitoring = require('../models/StockMonitoring').init(sequelize);
models.NetworkActivity = require('../models/NetworkActivity').init(sequelize);
models.CustomerFeedback = require('../models/CustomerFeedback').init(sequelize);

// 6. Logistics
models.Shipment = require('../models/Shipment').init(sequelize);
models.Tracking = require('../models/Tracking').init(sequelize);
models.Vehicle = require('../models/Vehicle').init(sequelize);
models.Logistics = require('../models/Logistics').init(sequelize);
models.DeliveryRisk = require('../models/DeliveryRisk').init(sequelize);

// 7. Audit
models.AuditLog = require('../models/AuditLog').init(sequelize);
models.SystemActivityLog = require('../models/SystemActivityLog').init(sequelize);

// 8. Prediction
models.PredictionModel = require('../models/PredictionModel').init(sequelize);
models.PredictionCache = require('../models/PredictionCache').init(sequelize);
models.SalesPrediction = require('../models/SalesPrediction').init(sequelize);

// 9. RAG
models.KnowledgeBase = require('../models/KnowledgeBase').init(sequelize);
models.ConversationEmbedding = require('../models/ConversationEmbedding').init(sequelize);

// 10. AI Chat
models.ChatHistory = require('../models/ChatHistory').init(sequelize);

// 11. Enterprise Risk
models.OrderRisk = require('../models/OrderRisk').init(sequelize);
models.OrderRiskEmbedding = require('../models/OrderRiskEmbedding').init(sequelize);
models.OrderRiskAssessment = require('../models/OrderRiskAssessment').init(sequelize);
models.SupplierPerformance = require('../models/SupplierPerformance').init(sequelize);
models.EmbeddingSyncQueue = require('../models/EmbeddingSyncQueue').init(sequelize);

// Associations
    Object.keys(models).forEach(modelName => {
      if (models[modelName].associate) {
        console.log(`Sequelize: Associating ${modelName}...`);
        try {
          models[modelName].associate(models);
        } catch (assocError) {
          console.error(`❌ Error associating ${modelName}:`, assocError);
          throw assocError;
        }
      }
    });

const initialize = async (options = { alter: false }) => {
  try {
    await sequelize.authenticate();
    logger.info('Sequelize: Database connection has been established successfully.');
    
    // Sync models
    await sequelize.sync(options);
    logger.info(`Sequelize: Models synced successfully (alter: ${options.alter}).`);
    
    return true;
  } catch (error) {
    logger.error('Sequelize: Database initialization failed:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  Sequelize,
  models,
  initialize,
  ...models
};
