const express = require('express');
const router = express.Router();
const { Inventory, StockMovement } = require('../models');

// Moving Average Model (Forecast Demand)
function forecastDemand(history) {
    if (!history || history.length === 0) return 0;
    // Take exactly the last 7 movements to compute the moving average
    const last7 = history.slice(-7);
    const avg = last7.reduce((sum, v) => sum + v, 0) / last7.length;
    return Math.round(avg);
}

// @route   GET /api/forecast/:sku
// @desc    Forecasting inventory run-out via simple moving average over recent movements
router.get('/:sku', async (req, res) => {
    try {
        const product = await Inventory.findOne({ where: { sku: req.params.sku } });

        if (!product) {
            return res.status(404).json({ success: false, message: 'SKU not found' });
        }

        // Simulating inventory_history with StockMovement out-movements
        const movements = await StockMovement.findAll({
            where: { inventory_id: product.inventory_id },
            order: [['movement_time', 'ASC']]
        });

        // Filter for OUT movements (sales, dispatch, loss) indicating usage/burn rate
        const outMovements = movements.filter(m => (m.movement_type || '').toLowerCase() === 'out' || (m.movement_type || '').toLowerCase() === 'sale');

        // Extract raw quantities
        const historicalQuantities = outMovements.map(r => Math.abs(r.quantity));

        let forecast = forecastDemand(historicalQuantities);

        // Fallback: If no history exists, synthesize a minimal baseline proportional to currently held stock
        if (historicalQuantities.length === 0) {
            forecast = Math.round(product.current_stock * 0.05) || 5;
        }

        res.json({
            sku: req.params.sku,
            forecast,
            current_stock: product.current_stock,
            days_until_empty: forecast > 0 ? Math.floor(product.current_stock / forecast) : 999
        });

    } catch (error) {
        console.error('Forecast error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
