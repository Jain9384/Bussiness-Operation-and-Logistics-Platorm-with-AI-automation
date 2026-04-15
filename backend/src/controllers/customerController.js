const { Customer } = require('../models');
const logger = require('../utils/logger');

/**
 * Get all customers
 */
exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.findAll({
            order: [['first_name', 'ASC'], ['last_name', 'ASC']]
        });
        res.json(customers);
    } catch (error) {
        logger.error('Error fetching customers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching customers',
            error: error.message
        });
    }
};

/**
 * Get customer by ID
 */
exports.getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        const customer = await Customer.findByPk(id);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.json(customer);
    } catch (error) {
        logger.error('Error fetching customer:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching customer',
            error: error.message
        });
    }
};

/**
 * Create new customer
 */
exports.createCustomer = async (req, res) => {
    try {
        const customer = await Customer.create(req.body);
        res.status(201).json(customer);
    } catch (error) {
        logger.error('Error creating customer:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating customer',
            error: error.message
        });
    }
};
