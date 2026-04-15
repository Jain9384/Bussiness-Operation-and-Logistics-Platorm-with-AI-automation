// backend/src/routes/dailySummary.js
const express = require('express');
const router = express.Router();
const dailySummaryService = require('../services/dailySummaryService');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Generate daily summary
router.post('/generate', async (req, res, next) => {
  try {
    const { date } = req.body;
    const summary = await dailySummaryService.generateDailySummary(date ? new Date(date) : undefined);
    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
});

// Get latest summary
router.get('/latest', async (req, res, next) => {
  try {
    const summary = await dailySummaryService.getLatestSummary();
    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
});

// Get summary by date
router.get('/date/:date', async (req, res, next) => {
  try {
    const { date } = req.params;
    const summary = await dailySummaryService.getSummaryByDate(new Date(date));
    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
});

module.exports = router;