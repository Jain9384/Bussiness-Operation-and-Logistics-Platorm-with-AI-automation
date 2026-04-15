const { DataTypes } = require('sequelize');

class Notification {
    static init(sequelize, Sequelize) {
        return sequelize.define('Notification', {
            notification_id: {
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
            category: {
                type: DataTypes.STRING(30),
                allowNull: false
            },
            priority: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'medium'
            },
            title: {
                type: DataTypes.STRING,
                allowNull: false
            },
            message: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            channels: {
                type: DataTypes.JSONB,
                defaultValue: ['in-app'],
                comment: 'Array of delivery channels: in-app, email'
            },
            delivery_status: {
                type: DataTypes.STRING(20),
                defaultValue: 'delivered',
                comment: 'Delivery status for debugging'
            },
            metadata: {
                type: DataTypes.JSONB,
                defaultValue: {},
                comment: 'Category-specific data and email content'
            },
            read_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            acknowledged_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            acknowledged_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'user_id'
                }
            },
            archived_at: {
                type: DataTypes.DATE,
                allowNull: true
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
            tableName: 'notifications',
            timestamps: true,
            underscored: true,
            indexes: [
                { fields: ['user_id'] },
                { fields: ['category'] },
                { fields: ['priority'] },
                { fields: ['read_at'] },
                { fields: ['acknowledged_at'] },
                { fields: ['archived_at'] },
                { fields: ['created_at'] }
            ]
        });
    }

    static associate(models) {
        this.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'User'
        });

        this.belongsTo(models.User, {
            foreignKey: 'acknowledged_by',
            as: 'AcknowledgedBy'
        });
    }

    // Helper methods
    isUnread() {
        return this.read_at === null;
    }

    isAcknowledged() {
        return this.acknowledged_at !== null;
    }

    isArchived() {
        return this.archived_at !== null;
    }

    getPriorityColor() {
        const colors = {
            low: '#10b981',
            medium: '#f59e0b',
            high: '#ef4444',
            critical: '#dc2626'
        };
        return colors[this.priority] || '#6b7280';
    }

    getCategoryIcon() {
        const icons = {
            inventory: '📦',
            risk: '⚠️',
            revenue: '📉',
            system: '⚙️'
        };
        return icons[this.category] || '📬';
    }
}

module.exports = Notification;
