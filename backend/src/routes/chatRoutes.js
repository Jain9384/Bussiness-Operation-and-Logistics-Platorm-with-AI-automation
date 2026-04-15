const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get all chat sessions (History)
router.get('/sessions', chatController.getSessions);
router.get('/history', chatController.getSessions); // Alias for compatibility with snippet fix

// Get messages for a specific session
router.get('/:sessionId', chatController.getSessionMessages);

// Save a new message
router.post('/', chatController.saveMessage);

// Edit a message and reprocess with AI
router.put('/:id', chatController.updateMessage);

// Delete an entire session
router.delete('/sessions/:sessionId', chatController.deleteSession);

// Delete a message
router.delete('/:id', chatController.deleteMessage);

module.exports = router;
