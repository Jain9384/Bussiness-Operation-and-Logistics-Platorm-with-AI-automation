// backend/src/middleware/auth.js
const { auth } = require('../config/firebase');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const logger = require('../utils/logger');

const jwt = require('jsonwebtoken');
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Debug: Trace token presence
    if (authHeader) {
        console.log(`[Auth] Incoming token found: ${authHeader.substring(0, 15)}...`);
    } else {
        console.warn(`[Auth] No Authorization header for: ${req.originalUrl}`);
    }

    // 🔥 Check header exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false,
        error: "No authentication token provided" 
      });
    }

    const token = authHeader.split(" ")[1];

    // 🔥 Safe fallback for secret
    const secret = process.env.JWT_SECRET || 'your-jwt-secret-key';

    // Verify Custom JWT
    const decoded = jwt.verify(token, secret);

    const { User } = require('../models');

    // Check if user exists and is active
    const userId = decoded.id;
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "User not found"
      });
    }

    // Attach user to request object
    req.user = {
      id: user.user_id, // Map database user_id to req.user.id for downstream logic
      email: user.email,
      role: user.role,
      name: user.full_name
    };

    next();

  } catch (error) {
    console.error("AUTH ERROR:", error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: "Token expired"
      });
    }

    return res.status(401).json({
      success: false,
      error: "Invalid or expired token"
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      // Check if user's role is included in the allowed roles
      // Note: req.user.role is populated by the authenticate middleware from the JWT token
      if (!roles.includes(req.user.role)) {
        logger.warn(`Access denied for user ${req.user.id} with role ${req.user.role}. Required: ${roles.join(', ')}`);
        throw new ForbiddenError('Insufficient permissions');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to check if email is verified
 */
const checkEmailVerified = (req, res, next) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!req.user.emailVerified) {
      throw new ForbiddenError('Please verify your email address');
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Export middleware functions
console.log('DEBUG: Auth middleware loading...');
console.trace('Auth trace:');
console.log('Auth middleware exporting:', { authenticate: typeof authenticate, authorize: typeof authorize });
module.exports = {
  authenticate,
  authorize,
  checkEmailVerified,
  // Role-based middleware shortcuts
  requireAdmin: [authenticate, authorize('admin', 'superadmin')],
  requireSuperAdmin: [authenticate, authorize('superadmin')],
  requireAuth: [authenticate, checkEmailVerified]
};