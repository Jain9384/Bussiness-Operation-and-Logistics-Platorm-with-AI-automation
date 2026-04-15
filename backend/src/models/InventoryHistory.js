const { Model, DataTypes } = require('sequelize');

class InventoryHistory extends Model {
    static init(sequelize) {
        return super.init({
            history_id: {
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
            transaction_type: {
                type: DataTypes.STRING(30),
                allowNull: false
            },
            quantity_change: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            quantity_before: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            quantity_after: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            unit_cost: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            total_cost: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: true
            },
            reference_type: {
                type: DataTypes.STRING(50),
                allowNull: true,
                comment: 'order, manual, agi_decision, system'
            },
            reference_id: {
                type: DataTypes.STRING(255),
                allowNull: true
            },
            notes: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            agi_decision_id: {
                type: DataTypes.UUID,
                allowNull: true
            },
            confidence_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            decision_rationale: {
                type: DataTypes.JSONB,
                allowNull: true
            },
            performed_by: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            ip_address: {
                type: DataTypes.STRING(45),
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'InventoryHistory',
            tableName: 'inventory_history',
            timestamps: true,
            createdAt: 'performed_at',
            updatedAt: false
        });
    }

    static associate(models) {
        InventoryHistory.belongsTo(models.Inventory, {
            foreignKey: 'inventory_id',
            as: 'inventory'
        });
    }
}

module.exports = InventoryHistory;
