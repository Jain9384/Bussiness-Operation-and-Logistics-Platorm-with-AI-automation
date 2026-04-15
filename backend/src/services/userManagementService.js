const { User } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const emailService = require('./emailService');

/**
 * User Management Service for admin operations
 */
class UserManagementService {
    /**
     * Create a new user
     */
    async createUser({ username, email, password, displayName, role = 'viewer' }) {
        try {
            // Validate role
            const validRoles = ['admin', 'manager', 'operator', 'vendor', 'viewer'];
            if (!validRoles.includes(role)) {
                throw new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
            }

            // Check if user already exists
            const existingUser = await User.findOne({
                where: {
                    [Op.or]: [{ email }, { username }]
                }
            });

            if (existingUser) {
                throw new Error('User with this email or username already exists');
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            const user = await User.create({
                username,
                email,
                password: hashedPassword,
                displayName: displayName || username,
                role,
                isActive: true
            });

            // Send welcome email (if email service is configured)
            try {
                await emailService.sendEmail({
                    to: email,
                    subject: 'Welcome to Logistics Platform',
                    template: 'welcome',
                    context: {
                        username,
                        displayName: displayName || username,
                        role,
                        loginUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`
                    }
                });
            } catch (emailError) {
                console.error('Failed to send welcome email:', emailError);
                // Don't fail user creation if email fails
            }

            // Remove password from response
            const userResponse = user.toJSON();
            delete userResponse.password;

            return userResponse;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    /**
     * Get list of all users with optional filters
     */
    async listUsers({ role, isActive, search, page = 1, limit = 50 }) {
        try {
            const where = {};

            if (role) {
                where.role = role;
            }

            if (isActive !== undefined) {
                where.isActive = isActive;
            }

            if (search) {
                where[Op.or] = [
                    { username: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                    { displayName: { [Op.like]: `%${search}%` } }
                ];
            }

            const offset = (page - 1) * limit;

            const { count, rows: users } = await User.findAndCountAll({
                where,
                attributes: { exclude: ['password'] },
                order: [['createdAt', 'DESC']],
                limit,
                offset
            });

            return {
                users,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            };
        } catch (error) {
            console.error('Error listing users:', error);
            throw error;
        }
    }

    /**
     * Update user role
     */
    async updateUserRole(userId, newRole) {
        try {
            const validRoles = ['admin', 'manager', 'operator', 'vendor', 'viewer'];
            if (!validRoles.includes(newRole)) {
                throw new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
            }

            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            const oldRole = user.role;
            user.role = newRole;
            await user.save();

            // Send notification email
            try {
                await emailService.sendEmail({
                    to: user.email,
                    subject: 'Role Update - Logistics Platform',
                    template: 'role-update',
                    context: {
                        username: user.username,
                        oldRole,
                        newRole,
                        displayName: user.displayName
                    }
                });
            } catch (emailError) {
                console.error('Failed to send role update email:', emailError);
            }

            const userResponse = user.toJSON();
            delete userResponse.password;

            return userResponse;
        } catch (error) {
            console.error('Error updating user role:', error);
            throw error;
        }
    }

    /**
     * Deactivate user
     */
    async deactivateUser(userId) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            user.isActive = false;
            await user.save();

            // Send deactivation email
            try {
                await emailService.sendEmail({
                    to: user.email,
                    subject: 'Account Deactivated - Logistics Platform',
                    template: 'account-deactivated',
                    context: {
                        username: user.username,
                        displayName: user.displayName,
                        supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics.com'
                    }
                });
            } catch (emailError) {
                console.error('Failed to send deactivation email:', emailError);
            }

            return { message: 'User deactivated successfully', userId };
        } catch (error) {
            console.error('Error deactivating user:', error);
            throw error;
        }
    }

    /**
     * Reactivate user
     */
    async activateUser(userId) {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            user.isActive = true;
            await user.save();

            // Send reactivation email
            try {
                await emailService.sendEmail({
                    to: user.email,
                    subject: 'Account Reactivated - Logistics Platform',
                    template: 'account-activated',
                    context: {
                        username: user.username,
                        displayName: user.displayName,
                        loginUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`
                    }
                });
            } catch (emailError) {
                console.error('Failed to send activation email:', emailError);
            }

            const userResponse = user.toJSON();
            delete userResponse.password;

            return userResponse;
        } catch (error) {
            console.error('Error activating user:', error);
            throw error;
        }
    }

    /**
     * Get user activity statistics
     */
    async getUserActivity() {
        try {
            const totalUsers = await User.count();
            const activeUsers = await User.count({ where: { isActive: true } });
            const inactiveUsers = totalUsers - activeUsers;

            const roleDistribution = await User.findAll({
                attributes: [
                    'role',
                    [User.sequelize.fn('COUNT', User.sequelize.col('role')), 'count']
                ],
                group: ['role']
            });

            return {
                total: totalUsers,
                active: activeUsers,
                inactive: inactiveUsers,
                roleDistribution: roleDistribution.map(r => ({
                    role: r.role,
                    count: parseInt(r.dataValues.count)
                }))
            };
        } catch (error) {
            console.error('Error getting user activity:', error);
            throw error;
        }
    }

    /**
     * Delete user (soft delete - just deactivate)
     */
    async deleteUser(userId) {
        try {
            return await this.deactivateUser(userId);
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
}

// Export singleton instance
module.exports = new UserManagementService();
