const { Model, DataTypes } = require('sequelize');

class UserSession extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            login_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            logout_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            session_duration: {
                type: DataTypes.INTEGER, // Duration in seconds
                allowNull: true
            },
            ip_address: {
                type: DataTypes.STRING(45), // Supports IPv6
                allowNull: true
            },
            user_agent: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            device_type: {
                type: DataTypes.STRING(20), // desktop, mobile, tablet
                allowNull: true
            },
            browser: {
                type: DataTypes.STRING(50),
                allowNull: true
            },
            os: {
                type: DataTypes.STRING(50),
                allowNull: true
            },
            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true
            }
        }, {
            sequelize,
            tableName: 'user_sessions',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'UserSession'
        });
    }

    static associate(models) {
        UserSession.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    }
}

module.exports = UserSession;
