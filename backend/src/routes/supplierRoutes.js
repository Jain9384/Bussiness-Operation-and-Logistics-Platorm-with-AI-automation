const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');

// @route   GET /api/suppliers/performance
// @desc    Get on-time delivery percentages and delay stats per supplier
router.get('/performance', supplierController.getSupplierPerformance);

module.exports = router;
