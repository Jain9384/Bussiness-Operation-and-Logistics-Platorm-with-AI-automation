const winston = require('winston');
const path = require('path');
const fs = require('fs');

/**
 * AI Operations Logger
 * 
 * Centralized logging for all AI operations with structured output,
 * correlation IDs, and multiple log levels.
 */

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../../logs/ai');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Create logger instance
const aiLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    defaultMeta: { service: 'ai-assistant' },
    transports: [
        // Error logs
        new winston.transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),

        // Combined logs
        new winston.transports.File({
            filename: path.join(logsDir, 'combined.log'),
            maxsize: 10485760, // 10MB
            maxFiles: 10
        }),

        // Query logs
        new winston.transports.File({
            filename: path.join(logsDir, 'queries.log'),
            level: 'info',
            maxsize: 10485760,
            maxFiles: 10,
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            )
        })
    ]
});

// Add console output in development
if (process.env.NODE_ENV !== 'production') {
    aiLogger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
        )
    }));
}

/**
 * Log AI query
 */
aiLogger.logQuery = function (query, metadata = {}) {
    this.info('AI_QUERY', {
        type: 'query',
        query,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log retrieval operation
 */
aiLogger.logRetrieval = function (method, results, metadata = {}) {
    this.info('AI_RETRIEVAL', {
        type: 'retrieval',
        method,
        resultCount: results?.length || 0,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log LLM interaction
 */
aiLogger.logLLM = function (prompt, response, tokens, metadata = {}) {
    this.info('AI_LLM', {
        type: 'llm',
        promptLength: prompt?.length || 0,
        responseLength: response?.length || 0,
        tokens,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log performance metrics
 */
aiLogger.logPerformance = function (operation, latency, metadata = {}) {
    this.info('AI_PERFORMANCE', {
        type: 'performance',
        operation,
        latency_ms: latency,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log validation results
 */
aiLogger.logValidation = function (validationResults, metadata = {}) {
    this.info('AI_VALIDATION', {
        type: 'validation',
        ...validationResults,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log cost information
 */
aiLogger.logCost = function (tokens, cost, metadata = {}) {
    this.info('AI_COST', {
        type: 'cost',
        tokens,
        estimated_cost: cost,
        ...metadata,
        timestamp: new Date().toISOString()
    });
};

/**
 * Log error with context
 */
aiLogger.logError = function (error, context = {}) {
    this.error('AI_ERROR', {
        type: 'error',
        error: error.message,
        stack: error.stack,
        ...context,
        timestamp: new Date().toISOString()
    });
};

module.exports = aiLogger;
