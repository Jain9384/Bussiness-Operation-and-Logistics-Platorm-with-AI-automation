const { Model, DataTypes } = require('sequelize');

class SystemActivityLog extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id'
                }
            },
            module_accessed: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            action: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            resource_type: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            resource_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            timestamp: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            session_duration: {
                type: DataTypes.INTEGER,
                allowNull: true,
                comment: 'Time spent in module in seconds'
            },
            ip_address: {
                type: DataTypes.STRING(45),
                allowNull: true,
            },
            user_agent: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            metadata: {
                type: DataTypes.JSONB,
                allowNull: true,
            }
        }, {
            sequelize,
            tableName: 'system_activity_logs',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'SystemActivityLog',
            indexes: [
                {
                    fields: ['user_id']
                },
                {
                    fields: ['module_accessed']
                },
                {
                    fields: ['timestamp']
                },
                {
                    fields: ['user_id', 'module_accessed']
                }
            ]
        });
    }

    static associate(models) {
        SystemActivityLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    }
}

module.exports = SystemActivityLog;
