const { body, validationResult, param, query } = require('express-validator');
const { ValidationError } = require('../utils/errors');

/**
 * Validate request parameters
 * @param {Array} rules - Array of validation rules
 * @returns {Array} - Array of middleware functions
 */
const validate = (rules) => {
  return [
    // Process validation rules
    ...rules,
    
    // Custom middleware to check for validation errors
    (req, res, next) => {
      const errors = validationResult(req);
      
      if (errors.isEmpty()) {
        return next();
      }
      
      // Format validation errors
      const formattedErrors = {};
      errors.array().forEach(error => {
        const field = error.param;
        if (!formattedErrors[field]) {
          formattedErrors[field] = [];
        }
        formattedErrors[field].push(error.msg);
      });
      
      // Throw validation error
      throw new ValidationError(formattedErrors);
    }
  ];
};

// Common validation rules
const userValidationRules = {
  createUser: [
    body('email').isEmail().withMessage('Must be a valid email address'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/[0-9]/)
      .withMessage('Password must contain at least one number')
      .matches(/[a-z]/)
      .withMessage('Password must contain at least one lowercase letter')
      .matches(/[A-Z]/)
      .withMessage('Password must contain at least one uppercase letter'),
    body('firstName')
      .trim()
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ max: 50 })
      .withMessage('First name must be less than 50 characters'),
    body('lastName')
      .trim()
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ max: 50 })
      .withMessage('Last name must be less than 50 characters'),
    body('role')
      .optional()
      .isIn(['user', 'admin', 'superadmin'])
      .withMessage('Invalid role')
  ],
  
  login: [
    body('email').isEmail().withMessage('Must be a valid email address'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  
  updateProfile: [
    body('firstName')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('First name cannot be empty')
      .isLength({ max: 50 })
      .withMessage('First name must be less than 50 characters'),
    body('lastName')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Last name cannot be empty')
      .isLength({ max: 50 })
      .withMessage('Last name must be less than 50 characters'),
    body('currentPassword')
      .if(body('newPassword').exists())
      .notEmpty()
      .withMessage('Current password is required to change password'),
    body('newPassword')
      .optional()
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long')
      .matches(/[0-9]/)
      .withMessage('New password must contain at least one number')
      .matches(/[a-z]/)
      .withMessage('New password must contain at least one lowercase letter')
      .matches(/[A-Z]/)
      .withMessage('New password must contain at least one uppercase letter')
  ],
  
  userId: [
    param('userId')
      .isString()
      .withMessage('User ID must be a string')
      .notEmpty()
      .withMessage('User ID is required')
  ],
  
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer')
      .toInt(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
      .toInt()
  ]
};

module.exports = {
  validate,
  userValidationRules,
  body,
  param,
  query
};
