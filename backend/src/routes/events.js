// backend/src/routes/events.js
const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const aiService = require('../services/aiService');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get all events
router.get('/', async (req, res, next) => {
  try {
    const { limit = 50, status, severity } = req.query;
    
    let query = db.collection('events').orderBy('timestamp', 'desc');
    
    if (status) query = query.where('status', '==', status);
    if (severity) query = query.where('severity', '==', severity);
    
    const snapshot = await query.limit(parseInt(limit)).get();
    
    const events = [];
    snapshot.forEach(doc => {
      events.push({ id: doc.id, ...doc.data() });
    });
    
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
});

// Create event
router.post('/', async (req, res, next) => {
  try {
    const eventData = req.body;
    
    // AI classification
    const classification = await aiService.classifyEvent(eventData.description);
    
    const event = {
      ...eventData,
      severity: classification.severity,
      type: classification.type,
      timestamp: new Date(),
      status: 'PENDING',
      createdBy: req.user.uid
    };
    
    const docRef = await db.collection('events').add(event);
    
    res.status(201).json({ 
      success: true, 
      event: { id: docRef.id, ...event } 
    });
  } catch (error) {
    next(error);
  }
});

// Update event
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    await db.collection('events').doc(id).update({
      ...updates,
      updatedAt: new Date()
    });
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Delete event
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.collection('events').doc(id).delete();
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;