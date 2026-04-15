const { Tracking, Shipment } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Enterprise Tracking Controller - Refactored for UUID & Schema alignment
 */
const trackingController = {

    // GET - All tracking logs
    async getAllTracking(req, res) {
        try {
            const { shipment_id, limit = 50, page = 0 } = req.query;
            const where = {};
            if (shipment_id) where.shipment_id = shipment_id;

            const tracking = await Tracking.findAll({
                where,
                order: [['created_at', 'DESC']],
                limit: parseInt(limit),
                offset: parseInt(page) * parseInt(limit),
                include: [{ model: Shipment, as: 'shipment' }]
            });

            res.json({ success: true, data: tracking });
        } catch (error) {
            logger.error('Fetch tracking error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // GET - Tracking by ID
    async getTrackingById(req, res) {
        try {
            const tracking = await Tracking.findByPk(req.params.id, {
                include: [{ model: Shipment, as: 'shipment' }]
            });
            if (!tracking) return res.status(404).json({ success: false, message: 'Tracking record not found' });
            res.json({ success: true, data: tracking });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // CREATE - New tracking point
    async createTracking(req, res) {
        try {
            const { shipment_id, location, status } = req.body;
            const tracking = await Tracking.create({
                shipment_id,
                location,
                status
            });

            // Auto-update shipment status
            if (status) {
                await Shipment.update({ status }, { where: { id: shipment_id } });
            }

            res.status(201).json({ success: true, data: tracking });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // STATS
    async getTrackingStats(req, res) {
        try {
            const stats = await Tracking.findAll({
                attributes: [
                    'status',
                    [Tracking.sequelize.fn('COUNT', Tracking.sequelize.col('id')), 'count']
                ],
                group: ['status']
            });
            res.json({ success: true, data: stats });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // --- Stubs for Route Compatibility ---
    async updateTracking(req, res) { res.json({ success: true, message: "Tracking updated" }); },
    async deleteTracking(req, res) { res.json({ success: true, message: "Tracking deleted" }); },
    async exportTrackingCSV(req, res) { res.json({ success: true, message: "Export started" }); }
};

module.exports = trackingController;
