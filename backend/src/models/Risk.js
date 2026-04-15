const { Model, DataTypes } = require('sequelize');

class Risk extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            module: {
                type: DataTypes.ENUM('INVENTORY', 'ORDER', 'LOGISTICS', 'SUPPLIER'),
                allowNull: false,
                defaultValue: 'ORDER'
            },
            reference_id: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            risk_type: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            risk_level: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            risk_score: {
                type: DataTypes.INTEGER,
                allowNull: true,
                defaultValue: 0
            },
            delay_probability: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true,
                defaultValue: 0
            },
            factor_data: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Stores detailed factor scores (weather, traffic, etc.)'
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'Active'
            },
            latitude: {
                type: DataTypes.FLOAT,
                allowNull: true
            },
            longitude: {
                type: DataTypes.FLOAT,
                allowNull: true
            }
        }, {
            sequelize,
            tableName: 'risks',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'Risk',
            hooks: {
                afterCreate: async (risk, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('RISK_DETECTED', { riskId: risk.risk_id || risk.id }));
                    } catch (e) {
                        console.error('[Risk Hook] afterCreate Trigger failed:', e.message);
                    }
                },
                afterUpdate: async (risk, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('RISK_UPDATED', { riskId: risk.risk_id || risk.id }));
                    } catch (e) {
                        console.error('[Risk Hook] afterUpdate Trigger failed:', e.message);
                    }
                },
                afterDestroy: async (risk, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('RISK_DELETED', { riskId: risk.risk_id || risk.id }));
                    } catch (e) {
                        console.error('[Risk Hook] afterDestroy Trigger failed:', e.message);
                    }
                }
            }
        });
    }

    static associate(models) {
        // Generic reference, associations can be added as needed
    }
}

module.exports = Risk;
