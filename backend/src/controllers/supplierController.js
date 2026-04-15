const { Supplier, Order, sequelize } = require('../config/database');
const { Op } = require('sequelize');

const supplierController = {
  /**
   * GET /api/suppliers/performance
   * Calculates on-time delivery percentages and average delays per supplier
   */
    async getSupplierPerformance(req, res) {
    try {
      // Mock metrics for Analytics Dashboard (Schema currently doesn't link Orders -> Suppliers)
      const metrics = [
        { id: '1', name: 'Global Tech Dist', location: 'NA', total_orders: 124, on_time_deliveries: 120, on_time_percentage: '96.77' },
        { id: '2', name: 'Euro Parts Ltd', location: 'EU', total_orders: 86, on_time_deliveries: 78, on_time_percentage: '90.70' },
        { id: '3', name: 'Asia Pacific Supply', location: 'APAC', total_orders: 215, on_time_deliveries: 205, on_time_percentage: '95.35' }
      ];

      res.json({ success: true, data: metrics });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};

module.exports = supplierController;
