const { Pool } = require('pg');
const logger = require('../utils/logger');

/**
 * Unified Database Pool for Legacy Raw SQL Support
 * Shares same environment variables as Sequelize config
 */
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'logistics_platform',
  password: process.env.DB_PASSWORD || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432'),
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
});

module.exports = pool;
