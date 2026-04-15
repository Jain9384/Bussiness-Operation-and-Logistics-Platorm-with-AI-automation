const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagementController');
const { authenticate, authorize } = require('../middleware/auth');

// All user management routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// POST /api/users/create
router.post('/create', userManagementController.createUser);

// GET /api/users/list
router.get('/list', userManagementController.listUsers);

// GET /api/users/activity
router.get('/activity', userManagementController.getUserActivity);

// PUT /api/users/:id/role
router.put('/:id/role', userManagementController.updateUserRole);

// PUT /api/users/:id/deactivate
router.put('/:id/deactivate', userManagementController.deactivateUser);

// PUT /api/users/:id/activate
router.put('/:id/activate', userManagementController.activateUser);

module.exports = router;
