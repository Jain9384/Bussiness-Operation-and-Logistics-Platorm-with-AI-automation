const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');
const logisticsService = require('../services/logisticsService');
const logisticsController = require('../controllers/logisticsController');
const { models } = require('../config/database');
const { Shipment, Tracking, Vehicle } = models;

/**
 * GET /api/logistics/delays
 * Detailed delay analytics for dashboard
 */
router.get('/delays', logisticsController.getDelayedShipments);

/**
 * GET /api/logistics
 * Main dashboard endpoint for logistics intelligence
 */
router.get('/', async (req, res) => {
    try {
        const { search, status, sort, dir } = req.query;
        const result = await logisticsService.getAllLogisticsData({ search, status, sort, dir });
        
        res.json({ 
            success: true, 
            data: result.data, 
            kpis: result.kpis 
        });
    } catch (error) {
        logger.error('Logistics: Root fetch failed:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
router.get('/shipments', async (req, res) => {
    try {
        const shipments = await Shipment.findAll({
            order: [['created_at', 'DESC']],
            include: [{ model: Tracking, as: 'tracking_history' }]
        });
        res.json({ success: true, data: shipments });
    } catch (error) {
        logger.error('Logistics: Fetch shipments failed:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * GET /api/logistics/stats
 */
router.get('/stats', async (req, res) => {
    try {
        const kpis = await logisticsService.getLogisticsKPIs();
        res.json({ success: true, data: kpis });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * POST /api/logistics/tracking
 */
router.post('/tracking', async (req, res) => {
    try {
        const { shipment_id, location, status, risk_level, delay_days } = req.body;
        const tracking = await Tracking.create({
            shipment_id,
            location,
            status
        });
        
        // Update shipment details if provided
        const updates = {};
        if (status) updates.status = status;
        if (risk_level) updates.risk_level = risk_level;
        if (delay_days !== undefined) updates.delay_days = delay_days;
        if (location) updates.current_location = location;

        if (Object.keys(updates).length > 0) {
            await Shipment.update(updates, { where: { id: shipment_id } });
        }

        // Emit real-time updates for the "LIVE FEED"
        await logisticsService.broadcastUpdate(shipment_id, {
            status,
            location,
            risk: risk_level || 'LOW'
        });

        res.status(201).json({ success: true, data: tracking });
    } catch (error) {
        logger.error('Logistics: Tracking update failed:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
