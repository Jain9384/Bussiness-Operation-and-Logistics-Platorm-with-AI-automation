// src/routes/supplymind.js
const express = require('express');
const router = express.Router();
const supplyMindService = require('../services/supplymindService');

// POST /api/supplymind/query
router.post('/query', async (req, res) => {
  try {
    const { query, sessionId } = req.body;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Missing query in request body' });
    }
    const result = await supplyMindService.handleQuery(query, sessionId);
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('SupplyMind error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
