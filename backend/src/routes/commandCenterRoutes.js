const express = require('express');
const router = express.Router();
const commandCenterController = require('../controllers/commandCenterController');
const { authenticate } = require('../middleware/auth');

// Note: authentication middleware excluded for quick demonstration as requested, 
// usually we'd add `authenticate` here.

// Get complete real-time bootstrap state for the dashboard
router.get('/state', commandCenterController.getCommandCenterState);

// Trigger a manual playbook mitigation action
router.post('/action', commandCenterController.triggerAction);

module.exports = router;
