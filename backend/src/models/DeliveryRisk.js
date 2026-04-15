const { Model, DataTypes } = require('sequelize');

class DeliveryRisk extends Model {
    static init(sequelize) {
        return super.init({
            risk_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'orders',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            latitude: {
                type: DataTypes.DECIMAL(10, 8),
                allowNull: true,
            },
            longitude: {
                type: DataTypes.DECIMAL(11, 8),
                allowNull: true,
            },
            formatted_address: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            place_id: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            weather_condition: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            weather_alert: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            weather_temp: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true,
            },
            weather_score: {
                type: DataTypes.DECIMAL(4, 2),
                defaultValue: 0,
            },
            traffic_delay_mins: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
            },
            traffic_incident: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            traffic_score: {
                type: DataTypes.DECIMAL(4, 2),
                defaultValue: 0,
            },
            distance_km: {
                type: DataTypes.DECIMAL(8, 2),
                allowNull: true,
            },
            route_score: {
                type: DataTypes.DECIMAL(4, 2),
                defaultValue: 0,
            },
            driver_score: {
                type: DataTypes.DECIMAL(4, 2),
                defaultValue: 0,
            },
            inventory_sensitivity: {
                type: DataTypes.STRING(20),
                defaultValue: 'LOW', // LOW, MEDIUM, HIGH, CRITICAL
            },
            risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                defaultValue: 0,
            },
            risk_level: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'LOW', // LOW, MEDIUM, HIGH, CRITICAL
            },
            last_calculated_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            }
        }, {
            sequelize,
            tableName: 'delivery_risk_analysis',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'DeliveryRisk'
        });
    }

    static associate(models) {
        DeliveryRisk.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = DeliveryRisk;
