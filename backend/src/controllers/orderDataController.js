const { OrderData } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Get all orders data with pagination, search, and filters
 */
exports.getAllOrdersData = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            search = '',
            customerType = '',
            carrier = '',
            inspectionStatus = ''
        } = req.query;

        const offset = (page - 1) * limit;

        // Build where clause
        const where = {};

        if (search) {
            where[Op.or] = [
                { shipping_carrier: { [Op.iLike]: `%${search}%` } },
                { supplier_location: { [Op.iLike]: `%${search}%` } },
                { route: { [Op.iLike]: `%${search}%` } }
            ];
        }

        if (customerType) {
            where.customer_type = customerType;
        }

        if (carrier) {
            where.shipping_carrier = carrier;
        }

        if (inspectionStatus) {
            where.inspection_status = inspectionStatus;
        }

        const { count, rows } = await OrderData.findAndCountAll({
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
        logger.error('Error fetching orders data:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching orders data',
            error: error.message
        });
    }
};

/**
 * Get single order data by ID
 */
exports.getOrderDataById = async (req, res) => {
    try {
        const { id } = req.params;

        const orderData = await OrderData.findByPk(id);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: 'Order data not found'
            });
        }

        res.json({
            success: true,
            data: orderData
        });
    } catch (error) {
        logger.error('Error fetching order data:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching order data',
            error: error.message
        });
    }
};

/**
 * Create new order data
 */
exports.createOrderData = async (req, res) => {
    try {
        const orderData = await OrderData.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Order data created successfully',
            data: orderData
        });
    } catch (error) {
        logger.error('Error creating order data:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating order data',
            error: error.message
        });
    }
};

/**
 * Update order data
 */
exports.updateOrderData = async (req, res) => {
    try {
        const { id } = req.params;

        const orderData = await OrderData.findByPk(id);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: 'Order data not found'
            });
        }

        await orderData.update(req.body);

        res.json({
            success: true,
            message: 'Order data updated successfully',
            data: orderData
        });
    } catch (error) {
        logger.error('Error updating order data:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating order data',
            error: error.message
        });
    }
};

/**
 * Delete order data
 */
exports.deleteOrderData = async (req, res) => {
    try {
        const { id } = req.params;

        const orderData = await OrderData.findByPk(id);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: 'Order data not found'
            });
        }

        await orderData.destroy();

        res.json({
            success: true,
            message: 'Order data deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting order data:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting order data',
            error: error.message
        });
    }
};

/**
 * Export orders data to CSV
 */
exports.exportOrdersDataCSV = async (req, res) => {
    try {
        const ordersData = await OrderData.findAll({
            order: [['created_at', 'DESC']]
        });

        // Convert to CSV format
        const headers = [
            'order_data_id', 'price', 'available_qty', 'revenue', 'customer_type',
            'stock_level', 'lead_time_days', 'circle_time_days', 'shipping_carrier',
            'shipping_cost', 'supplier_location', 'route', 'lead_time_product',
            'manufacture_lead_time', 'inspection_status', 'defect_rate', 'transport_mode', 'costs'
        ];

        const csvRows = [headers.join(',')];

        ordersData.forEach(record => {
            const values = headers.map(header => {
                const value = record[header];
                return typeof value === 'string' ? `"${value}"` : value;
            });
            csvRows.push(values.join(','));
        });

        const csv = csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=orders_data.csv');
        res.send(csv);
    } catch (error) {
        logger.error('Error exporting orders data:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting orders data',
            error: error.message
        });
    }
};

/**
 * Get orders data statistics
 */
exports.getOrdersDataStats = async (req, res) => {
    try {
        const total = await OrderData.count();
        const pending = await OrderData.count({ where: { inspection_status: 'Pending' } });
        const passed = await OrderData.count({ where: { inspection_status: 'Pass' } });
        const failed = await OrderData.count({ where: { inspection_status: 'Fail' } });

        // Calculate total revenue
        const result = await OrderData.findOne({
            attributes: [
                [OrderData.sequelize.fn('SUM', OrderData.sequelize.col('revenue')), 'totalRevenue']
            ]
        });

        res.json({
            success: true,
            data: {
                total,
                pending,
                passed,
                failed,
                totalRevenue: parseFloat(result.dataValues.totalRevenue || 0)
            }
        });
    } catch (error) {
        logger.error('Error fetching orders data statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching orders data statistics',
            error: error.message
        });
    }
};
