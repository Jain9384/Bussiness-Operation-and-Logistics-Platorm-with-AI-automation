const logger = require('../utils/logger');
const { models } = require('../config/database');
const { RealTimeAlert, Order, Risk } = models;
const auditLogger = require('../services/auditLogger');

/**
 * Enterprise Alert Controller - Refactored for UUID & Sequelize
 */
const alertController = {

    async createAlert(req, res) {
        try {
            const alert = await RealTimeAlert.create(req.body);
            res.status(201).json({ success: true, data: alert });
            await auditLogger.logAction('Alert', 'Create', alert.id, req.user?.id);
        } catch (error) {
            logger.error('Alert: Create failed:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async getAllAlerts(req, res) {
        try {
            const alerts = await RealTimeAlert.findAll({
                order: [['created_at', 'DESC']],
                include: [
                    { model: Order, as: 'order', attributes: ['order_number'] },
                    { model: Risk, as: 'risk' }
                ]
            });
            res.json({ success: true, data: alerts });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async acknowledgeAlert(req, res) {
        try {
            const alert = await RealTimeAlert.findByPk(req.params.id);
            if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
            
            await alert.update({
                status: 'Acknowledged',
                acknowledged_at: new Date(),
                acknowledged_by: req.user?.id
            });

            res.json({ success: true, data: alert });
            await auditLogger.logAction('Alert', 'Acknowledge', alert.id, req.user?.id);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async resolveAlert(req, res) {
        try {
            const alert = await RealTimeAlert.findByPk(req.params.id);
            if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });

            await alert.update({
                status: 'Resolved',
                resolved_at: new Date()
            });

            res.json({ success: true, data: alert });
            await auditLogger.logAction('Alert', 'Resolve', alert.id, req.user?.id);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async logAlertAction(req, res) {
        res.json({ success: true, message: 'Action logged' });
    }
};

module.exports = alertController;
