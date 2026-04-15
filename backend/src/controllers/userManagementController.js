const userManagementService = require('../services/userManagementService');
const auditLogger = require('../services/auditLogger');

/**
 * Create new user (Admin only)
 */
exports.createUser = async (req, res) => {
    try {
        const { username, email, password, displayName, role } = req.body;

        // Validate required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Username, email, and password are required'
            });
        }

        const user = await userManagementService.createUser({
            username,
            email,
            password,
            displayName,
            role
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        });
        auditLogger.logUserAction('create', user?.user_id || user?.id, {
            email, role, created_by: req.user?.user_id, ip_address: req.ip
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * List all users with pagination
 */
exports.listUsers = async (req, res) => {
    try {
        const { role, isActive, search, page, limit } = req.query;

        const result = await userManagementService.listUsers({
            role,
            isActive: isActive !== undefined ? isActive === 'true' : undefined,
            search,
            page: parseInt(page) || 1,
            limit: parseInt(limit) || 50
        });

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error listing users:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to list users',
            message: error.message
        });
    }
};

/**
 * Update user role
 */
exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!role) {
            return res.status(400).json({
                success: false,
                error: 'Role is required'
            });
        }

        const user = await userManagementService.updateUserRole(id, role);

        res.status(200).json({
            success: true,
            message: 'User role updated successfully',
            data: user
        });
        auditLogger.logUserAction('update', id, {
            action: 'role_change', new_role: role,
            changed_by: req.user?.user_id, ip_address: req.ip
        });
    } catch (error) {
        console.error('Error updating user role:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Deactivate user
 */
exports.deactivateUser = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await userManagementService.deactivateUser(id);

        res.status(200).json({
            success: true,
            data: result
        });
        auditLogger.logUserAction('delete', id, {
            action: 'deactivate', deactivated_by: req.user?.user_id, ip_address: req.ip
        });
    } catch (error) {
        console.error('Error deactivating user:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Activate user
 */
exports.activateUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await userManagementService.activateUser(id);

        res.status(200).json({
            success: true,
            message: 'User activated successfully',
            data: user
        });
        auditLogger.logUserAction('update', id, {
            action: 'activate', activated_by: req.user?.user_id, ip_address: req.ip
        });
    } catch (error) {
        console.error('Error activating user:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Get user activity statistics
 */
exports.getUserActivity = async (req, res) => {
    try {
        const activity = await userManagementService.getUserActivity();

        res.status(200).json({
            success: true,
            data: activity
        });
    } catch (error) {
        console.error('Error getting user activity:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get user activity',
            message: error.message
        });
    }
};
