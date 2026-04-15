const { Model, DataTypes } = require('sequelize');

class Logistics extends Model {
    static init(sequelize) {
        return super.init({
            logistics_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: { model: 'orders', key: 'id' }
            },
            tracking_id: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            driver_name: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            vehicle_id: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            origin: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            destination: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            weight: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(50),
                allowNull: false,
                defaultValue: 'Processing'
            },
            current_location: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            eta: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            risk_level: {
                type: DataTypes.STRING(20),
                defaultValue: 'Low'
            },
            intelligence_note: {
                type: DataTypes.STRING(255),
                defaultValue: 'Normal'
            }
        }, {
            sequelize,
            modelName: 'Logistics',
            tableName: 'logistics',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            hooks: {
                afterCreate: async (logistics) => {
                    try {
                        const embeddingSync = require('../services/embeddingSync');
                        await embeddingSync.queueSync('logistics', logistics.logistics_id || logistics.id, 'INSERT');
                    } catch (err) {}
                },
                afterUpdate: async (logistics) => {
                    try {
                        const embeddingSync = require('../services/embeddingSync');
                        await embeddingSync.queueSync('logistics', logistics.logistics_id || logistics.id, 'UPDATE');
                    } catch (err) {}
                }
            }
        });
    }

    static associate(models) {
        Logistics.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = Logistics;
