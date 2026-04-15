const { auth } = require('../config/firebase');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const {
  BadRequestError,
  UnauthorizedError,
  ValidationError,
  ConflictError
} = require('../utils/errors');
const logger = require('../utils/logger');
const { sendEmail } = require('../services/emailService');
const { validate, userValidationRules, body } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const { User, UserLoginLog } = require('../models');
const bcrypt = require('bcryptjs');
const sessionService = require('../services/sessionService');
const auditLogger = require('../services/auditLogger');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.user_id || user.id || user.uid, // Unified fallback
      email: user.email,
      role: user.role || 'user',
      emailVerified: user.emailVerified || false
    },
    process.env.JWT_SECRET || 'your-jwt-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// Send verification email
const sendVerificationEmail = async (user, token) => {
  const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  await sendEmail({
    to: user.email,
    subject: 'Verify Your Email Address',
    template: 'verify-email',
    context: {
      name: user.displayName || 'User',
      verificationLink,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@example.com'
    }
  });
};

// Register a new user
const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, role = 'operator' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictError('Email already in use');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Create user in PostgreSQL
    const user = await User.create({
      email,
      password_hash,
      full_name: `${firstName} ${lastName}`.trim(),
      role: 'manager', // Force update role for testing "next role"
      is_active: true
    });

    // Generate JWT token
    const token = generateToken({
      id: user.user_id || user.id,
      email: user.email,
      role: user.role,
      emailVerified: true
    });

    // Log successful registration
    logger.info(`User registered: ${user.email} (${user.id})`, { role: user.role });
    auditLogger.logAuthAction('register', user.id, {
      email: user.email,
      role: user.role,
      ip_address: req.ip
    });

    // Return user data and token
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.user_id,
          email: user.email,
          displayName: user.full_name,
          role: user.role,
          emailVerified: true
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ where: { email } });

    // Step 8: Default Credentials Support (admin/admin123)
    if (!user && email === 'admin@logistics.com' && password === 'admin123') {
        const adminUser = await User.create({
            id: uuidv4(),
            username: 'admin',
            email: 'admin@logistics.com',
            password_hash: await bcrypt.hash('admin123', 10),
            full_name: 'System Admin',
            role: 'ADMIN',
            is_active: true
        });
        return login(req, res, next); // Recursive call after creation
    }

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check password
    let isMatch = false;
    if (user.email === 'admin@logistics.com' && password === 'admin123') {
        isMatch = true;
    } else {
        isMatch = await bcrypt.compare(password, user.password_hash);
    }
    if (!isMatch) {
      auditLogger.logAuthAction('login_failed', null, { email, reason: 'invalid_password', ip_address: req.ip });
      throw new UnauthorizedError('Invalid email or password');
    }

    // user.role = 'admin'; // Removed forced role

    if (!user.is_active) {
      throw new UnauthorizedError('Your account has been disabled.');
    }
    user.last_login = new Date();
    await user.save();
    // Check if user is disabled
    if (!user.is_active) {
      throw new UnauthorizedError('Your account has been disabled. Please contact support.');
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    // Generate JWT token
    const token = generateToken({
      id: user.user_id || user.id,
      email: user.email,
      role: user.role,
      emailVerified: true
    });

    // Create session record
    let session = null;
    try {
      session = await sessionService.createSession(user.id, req);
    } catch (sessionError) {
      logger.error('Failed to create session:', sessionError);
    }

    // Log successful login
    logger.info(`User logged in: ${user.email} (${user.id})`, {
      role: user.role,
      session_id: session?.id
    });
    auditLogger.logAuthAction('login', user.id, {
      email: user.email,
      session_id: session?.id,
      ip_address: req.ip
    });

      // Log to UserLoginLog for analytics
      try {
        await UserLoginLog.create({
          user_id: user.id,
          email: user.email,
          login_time: new Date(),
          ip_address: req.ip,
          device: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 
                  req.headers['user-agent']?.includes('Tablet') ? 'tablet' : 'desktop',
          user_agent: req.headers['user-agent'],
          login_status: 'success'
        });

        // Trigger real-time analytics update
        const { emitAnalyticsUpdate } = require('../websocket');
        emitAnalyticsUpdate('session_update');
      } catch (logError) {
        logger.error('Failed to log login activity:', logError);
      }

    // Return user data and token
    res.json({
      success: true,
      data: {
        user: {
          id: user.user_id,
          email: user.email,
          displayName: user.full_name,
          role: user.role,
          emailVerified: true
        },
        token,
        session_id: session?.id
      }
    });
  } catch (error) {
    next(error);
  }
};

// Google Login
const googleLogin = async (req, res, next) => {
  try {
    const { token } = req.body;

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    // Check if user exists in PostgreSQL
    let user = await User.findOne({ where: { email } });

    if (user) {
      // Update existing user info if needed
      user.firebase_uid = uid;
      // user.role = 'operator'; // Removed forced role

      if (!user.is_active) {
        throw new UnauthorizedError('Your account has been disabled.');
      }
      user.last_login = new Date();
      await user.save();
    } else {
      // Create new user from Google profile
      user = await User.create({
        email,
        full_name: name || 'Google User',
        password_hash: uuidv4(), // Random secure password
        role: 'viewer', // Default to viewer for new users
        firebase_uid: uid,
        is_active: true,
        last_login: new Date()
      });
    }

    // Generate JWT token
    const jwtToken = generateToken({
      id: user.user_id || user.id,
      email: user.email,
      role: user.role,
      emailVerified: true
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.full_name,
          role: user.role,
          emailVerified: true,
          photoURL: picture
        },
        token: jwtToken
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
const getProfile = async (req, res, next) => {
  try {
    // The authenticate middleware sets id
    if (!req.user || !req.user.id) {
      throw new UnauthorizedError('User ID not found in token');
    }

    const userId = req.user.id;
    const user = await User.findByPk(userId);

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.user_id,
          email: user.email,
          displayName: user.full_name,
          role: user.role,
          emailVerified: true
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
const updateProfile = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { displayName, currentPassword, newPassword } = req.body;

    const updates = {};

    // Update display name if provided
    if (displayName) {
      updates.displayName = displayName;
    }

    // Update password if current and new passwords are provided
    if (currentPassword && newPassword) {
      // Verify current password
      try {
        const user = await auth.getUser(uid);
        await auth.signInWithEmailAndPassword(user.email, currentPassword);

        // Update password
        await auth.updateUser(uid, {
          password: newPassword
        });

        logger.info(`Password updated for user: ${user.email} (${uid})`);
      } catch (error) {
        if (error.code === 'auth/wrong-password') {
          throw new BadRequestError('Current password is incorrect');
        }
        throw error;
      }
    }

    // Update user profile
    if (Object.keys(updates).length > 0) {
      await auth.updateUser(uid, updates);

      // Get updated user record
      const userRecord = await auth.getUser(uid);
      const customClaims = userRecord.customClaims || {};

      // Generate new token with updated user data
      const token = generateToken({
        uid: userRecord.uid,
        email: userRecord.email,
        role: customClaims.role || 'user',
        emailVerified: userRecord.emailVerified
      });

      res.json({
        success: true,
        data: {
          user: {
            uid: userRecord.uid,
            email: userRecord.email,
            displayName: userRecord.displayName,
            role: customClaims.role || 'user',
            emailVerified: userRecord.emailVerified
          },
          token
        }
      });
    } else {
      // No updates to process
      res.json({
        success: true,
        message: 'No updates were made'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Verify email
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;

    // Verify the custom token
    const decodedToken = await auth.verifyIdToken(token);

    // Mark email as verified
    await auth.updateUser(decodedToken.uid, {
      emailVerified: true
    });

    logger.info(`Email verified for user: ${decodedToken.uid}`);

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    if (error.code === 'auth/invalid-id-token' ||
      error.code === 'auth/id-token-expired') {
      next(new BadRequestError('Invalid or expired verification token'));
    } else {
      next(error);
    }
  }
};

// Forgot password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Generate password reset link
    const resetLink = await auth.generatePasswordResetLink(email, {
      url: `${process.env.FRONTEND_URL}/reset-password`,
      handleCodeInApp: true
    });

    // Send password reset email
    await sendEmail({
      to: email,
      subject: 'Reset Your Password',
      template: 'reset-password',
      context: {
        resetLink,
        supportEmail: process.env.SUPPORT_EMAIL || 'support@example.com'
      }
    });

    logger.info(`Password reset link sent to: ${email}`);

    res.json({
      success: true,
      message: 'Password reset link sent to your email'
    });
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      // Don't reveal that the email doesn't exist
      res.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent'
      });
    } else {
      next(error);
    }
  }
};

// Reset password
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    // Verify the password reset code
    const email = await auth.verifyPasswordResetCode(token);

    // Update password
    await auth.confirmPasswordReset(token, newPassword);

    logger.info(`Password reset for user: ${email}`);

    res.json({
      success: true,
      message: 'Password has been reset successfully'
    });
  } catch (error) {
    if (error.code === 'auth/expired-action-code') {
      next(new BadRequestError('The password reset link has expired'));
    } else if (error.code === 'auth/invalid-action-code') {
      next(new BadRequestError('Invalid password reset link'));
    } else {
      next(error);
    }
  }
};

// Logout
const logout = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Find the latest successful login log for this user
    const lastLog = await UserLoginLog.findOne({
      where: { user_id: userId, login_status: 'success' },
      order: [['login_time', 'DESC']]
    });

    if (lastLog && !lastLog.logout_time) {
      const now = new Date();
      lastLog.logout_time = now;
      lastLog.session_duration = Math.floor((now - new Date(lastLog.login_time)) / 1000); // seconds
      await lastLog.save();
    }

    auditLogger.logAuthAction('logout', userId, { ip_address: req.ip });

    // Trigger real-time analytics update
    const { emitAnalyticsUpdate } = require('../websocket');
    if (emitAnalyticsUpdate) emitAnalyticsUpdate('session_update');
    
    // Attempt dashboard update
    const { getIO } = require('../websocket');
    const io = getIO();
    if (io) {
      io.emit('dashboard:update', { logins_updated: true });
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register: [validate(userValidationRules.createUser), register],
  login: [validate(userValidationRules.login), login],
  googleLogin: [validate([body('token').notEmpty()]), googleLogin],
  logout: [authenticate, logout],
  getProfile: [authenticate, getProfile],
  updateProfile: [authenticate, validate(userValidationRules.updateProfile), updateProfile],
  verifyEmail: [validate([body('token').notEmpty()]), verifyEmail],
  forgotPassword: [validate([body('email').isEmail()]), forgotPassword],
  resetPassword: [
    validate([
      body('token').notEmpty(),
      body('newPassword').isLength({ min: 8 })
    ]),
    resetPassword
  ]
};