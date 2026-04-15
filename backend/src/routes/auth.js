const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { auth } = require('../config/firebase');
const { BadRequestError, UnauthorizedError } = require('../utils/errors');
const { v4: uuidv4 } = require('uuid'); // Need UUID for new users
const { authenticate } = require('../middleware/auth');

const authController = require('../controllers/authController');

// Register
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Google Login
router.post('/google', authController.googleLogin);

// Logout
router.post('/logout', authenticate, authController.logout);

// Get Profile (requires authentication)
router.get('/profile', authenticate, authController.getProfile);

// Update Profile
router.put('/profile', authController.updateProfile);

// Verify Email
router.post('/verify-email', authController.verifyEmail);

// Forgot Password
router.post('/forgot-password', authController.forgotPassword);

// Reset Password
router.post('/reset-password', authController.resetPassword);

module.exports = router;