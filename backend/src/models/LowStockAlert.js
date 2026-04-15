const { Model, DataTypes } = require('sequelize');

class LowStockAlert extends Model {
    static init(sequelize) {
        return super.init({
            alert_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            inventory_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'inventory',
                    key: 'inventory_id'
                }
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'active'
            },
            severity: {
                type: DataTypes.STRING(20),
                allowNull: true
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            reorder_threshold: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            recommended_quantity: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            recommended_supplier: {
                type: DataTypes.STRING(255),
                allowNull: true
            },
            estimated_demand: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            urgency_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            resolved_by: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            resolved_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            resolution_notes: {
                type: DataTypes.TEXT,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'LowStockAlert',
            tableName: 'low_stock_alerts',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false,
            hooks: {
                beforeSave: (alert) => {
                    if (alert.quantity === 0) {
                        alert.severity = 'critical';
                    } else if (alert.quantity <= alert.reorder_threshold * 0.5) {
                        alert.severity = 'high';
                    } else {
                        alert.severity = 'medium';
                    }
                }
            }
        });
    }

    static associate(models) {
        LowStockAlert.belongsTo(models.Inventory, {
            foreignKey: 'inventory_id',
            as: 'inventory'
        });
    }
}

module.exports = LowStockAlert;
