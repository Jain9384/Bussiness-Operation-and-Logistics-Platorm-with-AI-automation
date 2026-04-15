const logger = require('../utils/logger');
const { models } = require('../config/database');
const { User } = models;
const auditLogger = require('../services/auditLogger');

/**
 * Enterprise User Controller - Refactored for UUID & Sequelize
 */
const userController = {

    async createUser(req, res) {
        try {
            const user = await User.create(req.body);
            res.status(201).json({ success: true, data: user });
            await auditLogger.logAction('User', 'Create', user.id, req.user?.id);
        } catch (error) {
            logger.error('User: Create failed:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async getAllUsers(req, res) {
        try {
            const users = await User.findAll({ where: { is_active: true } });
            res.json({ success: true, data: users });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async getUserById(req, res) {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) return res.status(404).json({ success: false, message: 'User not found' });
            res.json({ success: true, data: user });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async updateUser(req, res) {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) return res.status(404).json({ success: false, message: 'User not found' });
            await user.update(req.body);
            res.json({ success: true, data: user });
            await auditLogger.logAction('User', 'Update', user.id, req.user?.id);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async deactivateUser(req, res) {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) return res.status(404).json({ success: false, message: 'User not found' });
            await user.update({ is_active: false });
            res.json({ success: true, message: 'User deactivated' });
            await auditLogger.logAction('User', 'Deactivate', user.id, req.user?.id);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

module.exports = userController;
