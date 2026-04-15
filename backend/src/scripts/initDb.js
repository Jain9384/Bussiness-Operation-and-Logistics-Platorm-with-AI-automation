require('dotenv').config();
const { sequelize } = require('../config/database');
const logger = require('../utils/logger');

async function initializeDatabase() {
  try {
    logger.info('Starting database initialization...');
    
    // Test the database connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    logger.info('Database synchronized successfully.');
    
    logger.info('Database initialization completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();
