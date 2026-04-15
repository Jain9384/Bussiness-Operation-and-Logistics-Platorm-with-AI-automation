const { Model, DataTypes } = require('sequelize');

class UserLoginLog extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                }
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            login_time: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            ip_address: {
                type: DataTypes.STRING(45),
                allowNull: true,
            },
            device: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            location: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            user_agent: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            login_status: {
                type: DataTypes.STRING(20),
                defaultValue: 'success',
            },
            logout_time: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            session_duration: {
                type: DataTypes.INTEGER,
                allowNull: true
            }
        }, {
            sequelize,
            tableName: 'user_login_logs',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'UserLoginLog'
        });
    }

    static associate(models) {
        UserLoginLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    }
}

module.exports = UserLoginLog;
