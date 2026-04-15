// backend/src/middleware/errorHandler.js
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Error handling middleware that processes all errors in the application
 */
const errorHandler = (err, req, res, next) => {
  // Default error status and message
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  let errors = err.errors;

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errorCode = 'VALIDATION_ERROR';
    errors = {};

    // Format validation errors
    if (err.details) {
      err.details.forEach((error) => {
        errors[error.path] = error.message;
      });
    }
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    errorCode = 'INVALID_TOKEN';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    errorCode = 'TOKEN_EXPIRED';
  } else if (err.code === 'P2002') {
    // Prisma unique constraint violation
    statusCode = 409;
    message = 'Resource already exists';
    errorCode = 'RESOURCE_EXISTS';
  }

  // Log the error
  if (statusCode >= 500) {
    logger.error({
      message: err.message,
      stack: err.stack,
      name: err.name,
      ...(req.user && { userId: req.user.id }),
      path: req.path,
      method: req.method,
      body: req.body,
      params: req.params,
      query: req.query,
    }, 'Server Error');
  } else {
    logger.warn({
      message: err.message,
      name: err.name,
      ...(req.user && { userId: req.user.id }),
      path: req.path,
      method: req.method,
    }, 'Client Error');
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      ...(errors && { errors }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

console.log('ErrorHandler exporting:', { errorHandler: typeof errorHandler });
module.exports = { errorHandler };