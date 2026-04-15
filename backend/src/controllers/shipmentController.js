const { Shipment } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const auditLogger = require('../services/auditLogger');

/**
 * Get all shipments with pagination, search, and filters
 */
exports.getAllShipments = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            search = '',
            delayed = ''
        } = req.query;

        const offset = (page - 1) * limit;

        // Build where clause
        const where = {};

        if (search) {
            where[Op.or] = [
                { shipment_id: { [Op.iLike]: `%${search}%` } },
                { origin_region: { [Op.iLike]: `%${search}%` } },
                { destination_region: { [Op.iLike]: `%${search}%` } }
            ];
        }

        if (delayed) {
            where.is_delayed = delayed;
        }

        const { count, rows } = await Shipment.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            data: rows,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        logger.error('Error fetching shipments:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching shipments',
            error: error.message
        });
    }
};

/**
 * Get single shipment by ID
 */
exports.getShipmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const shipment = await Shipment.findByPk(id);

        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: 'Shipment not found'
            });
        }

        res.json({
            success: true,
            data: shipment
        });
    } catch (error) {
        logger.error('Error fetching shipment:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching shipment',
            error: error.message
        });
    }
};

/**
 * Create new shipment
 */
exports.createShipment = async (req, res) => {
    try {
        const shipment = await Shipment.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Shipment created successfully',
            data: shipment
        });
        auditLogger.logShipmentAction('create', shipment.shipment_id, req.user?.user_id, {
            origin_region: shipment.origin_region,
            destination_region: shipment.destination_region,
            ip_address: req.ip
        });
    } catch (error) {
        logger.error('Error creating shipment:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating shipment',
            error: error.message
        });
    }
};

/**
 * Update shipment
 */
exports.updateShipment = async (req, res) => {
    try {
        const { id } = req.params;

        const shipment = await Shipment.findByPk(id);

        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: 'Shipment not found'
            });
        }

        await shipment.update(req.body);

        res.json({
            success: true,
            message: 'Shipment updated successfully',
            data: shipment
        });
        auditLogger.logShipmentAction('update', id, req.user?.user_id, {
            changed_fields: Object.keys(req.body), ip_address: req.ip
        });
    } catch (error) {
        logger.error('Error updating shipment:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating shipment',
            error: error.message
        });
    }
};

/**
 * Delete shipment
 */
exports.deleteShipment = async (req, res) => {
    try {
        const { id } = req.params;

        const shipment = await Shipment.findByPk(id);

        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: 'Shipment not found'
            });
        }

        await shipment.destroy();

        res.json({
            success: true,
            message: 'Shipment deleted successfully'
        });
        auditLogger.logShipmentAction('delete', id, req.user?.user_id, { ip_address: req.ip });
    } catch (error) {
        logger.error('Error deleting shipment:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting shipment',
            error: error.message
        });
    }
};

/**
 * Export shipments to CSV
 */
exports.exportShipmentsCSV = async (req, res) => {
    try {
        const shipments = await Shipment.findAll({
            order: [['created_at', 'DESC']]
        });

        // Convert to CSV format
        const headers = [
            'shipment_id', 'origin_region', 'destination_region', 'vessel_class',
            'transit_distance_nm', 'weather_score', 'port_congestion', 'carrier_reliability',
            'is_delayed', 'delay_reason'
        ];

        const csvRows = [headers.join(',')];

        shipments.forEach(record => {
            const values = headers.map(header => {
                const value = record[header];
                return typeof value === 'string' ? `"${value}"` : value;
            });
            csvRows.push(values.join(','));
        });

        const csv = csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=shipments_data.csv');
        res.send(csv);
        auditLogger.logShipmentAction('export', null, req.user?.user_id, {
            record_count: shipments.length, ip_address: req.ip
        });
    } catch (error) {
        logger.error('Error exporting shipments:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting shipments',
            error: error.message
        });
    }
};

/**
 * Get shipment statistics
 */
exports.getShipmentStats = async (req, res) => {
    try {
        const total = await Shipment.count();
        const delayed = await Shipment.count({ where: { is_delayed: 'Yes' } });
        const onTime = await Shipment.count({ where: { is_delayed: 'No' } });

        res.json({
            success: true,
            data: {
                total,
                delayed,
                onTime
            }
        });
    } catch (error) {
        logger.error('Error fetching shipment statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching shipment statistics',
            error: error.message
        });
    }
};
