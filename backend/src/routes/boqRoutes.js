const express = require('express');
const router = express.Router();
const { generateBOQ } = require('../services/boqService');

router.post('/generate', async (req, res) => {
  try {
    const { area, projectName } = req.body;
    const data = await generateBOQ(area, projectName);
    res.json(data);
  } catch(error) {
    console.error("Error generating BOQ:", error);
    res.status(500).json({ error: "Failed to generate BOQ" });
  }
});

module.exports = router;
