const { DataTypes } = require('sequelize');

class NotificationPreference {
    static init(sequelize, Sequelize) {
        return sequelize.define('NotificationPreference', {
            preference_id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'user_id'
                }
            },
            preferences: {
                type: DataTypes.JSONB,
                defaultValue: {
                    inventory: { enabled: true, channels: ['in-app', 'email'], min_priority: 'low' },
                    risk: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                    revenue: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                    system: { enabled: true, channels: ['in-app'], min_priority: 'medium' }
                },
                comment: 'Per-category notification preferences'
            },
            quiet_hours_start: {
                type: DataTypes.TIME,
                allowNull: true,
                comment: 'Start of quiet hours (applies to low/medium only)'
            },
            quiet_hours_end: {
                type: DataTypes.TIME,
                allowNull: true,
                comment: 'End of quiet hours'
            },
            created_at: {
                type: DataTypes.DATE,
                defaultValue: Sequelize.NOW
            },
            updated_at: {
                type: DataTypes.DATE,
                defaultValue: Sequelize.NOW
            }
        }, {
            tableName: 'notification_preferences',
            timestamps: true,
            underscored: true,
            indexes: [
                { fields: ['user_id'], unique: true }
            ]
        });
    }

    static associate(models) {
        this.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'User'
        });
    }

    // Get role-based defaults
    static getRoleDefaults(role) {
        const defaults = {
            admin: {
                inventory: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                risk: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                revenue: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                system: { enabled: true, channels: ['in-app', 'email'], min_priority: 'low' }
            },
            manager: {
                inventory: { enabled: true, channels: ['in-app'], min_priority: 'high' },
                risk: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                revenue: { enabled: true, channels: ['in-app', 'email'], min_priority: 'medium' },
                system: { enabled: true, channels: ['in-app'], min_priority: 'medium' }
            },
            warehouse: {
                inventory: { enabled: true, channels: ['in-app', 'email'], min_priority: 'low' },
                risk: { enabled: false, channels: [], min_priority: 'high' },
                revenue: { enabled: false, channels: [], min_priority: 'high' },
                system: { enabled: true, channels: ['in-app'], min_priority: 'medium' }
            }
        };

        return defaults[role] || defaults.warehouse;
    }
}

module.exports = NotificationPreference;
