const { Model, DataTypes } = require('sequelize');

class Shipment extends Model {
    static init(sequelize) {
        return super.init({
            shipment_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: { model: 'orders', key: 'id' }
            },
            address: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            origin: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            destination: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            latitude: {
                type: DataTypes.DECIMAL(10, 8),
                allowNull: true
            },
            longitude: {
                type: DataTypes.DECIMAL(11, 8),
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'Scheduled'
            },
            risk_level: {
                type: DataTypes.TEXT,
                defaultValue: 'LOW'
            },
            delay_minutes: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            delay_days: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            current_location: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            dispatch_date: {
                type: DataTypes.DATE,
                allowNull: true
            },
            delivery_date: {
                type: DataTypes.DATE,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'Shipment',
            tableName: 'shipments',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            hooks: {
                afterCreate: async (shipment, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('SHIPMENT_CREATED', { shipmentId: shipment.shipment_id || shipment.id }));
                    } catch (e) {
                        console.error('[Shipment Hook] afterCreate Trigger failed:', e.message);
                    }
                },
                afterUpdate: async (shipment, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        if (shipment.changed('status') || shipment.changed('delivery_date')) {
                            setImmediate(() => syncService.notifyDataChange('SHIPMENT_UPDATED', { shipmentId: shipment.id || shipment.shipment_id }));
                        }
                    } catch (e) {
                        console.error('[Shipment Hook] afterUpdate Trigger failed:', e.message);
                    }
                },
                afterDestroy: async (shipment, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('SHIPMENT_DELETED', { shipmentId: shipment.shipment_id || shipment.id }));
                    } catch (e) {
                        console.error('[Shipment Hook] afterDestroy Trigger failed:', e.message);
                    }
                }
            }
        });
    }

    static associate(models) {
        Shipment.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
        Shipment.hasMany(models.Tracking, { foreignKey: 'shipment_id', as: 'tracking_history' });
    }
}

module.exports = Shipment;
