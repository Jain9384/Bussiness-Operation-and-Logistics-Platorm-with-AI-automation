const { Model, DataTypes } = require('sequelize');

class AGIDecision extends Model {
    static init(sequelize) {
        return super.init({
            decision_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            decision_type: {
                type: DataTypes.STRING(50),
                allowNull: false,
                comment: 'reorder, threshold_adjust, supplier_switch'
            },
            inventory_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'inventory',
                    key: 'inventory_id'
                }
            },
            context: {
                type: DataTypes.JSONB,
                allowNull: false
            },
            recommended_action: {
                type: DataTypes.JSONB,
                allowNull: false
            },
            confidence_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: false
            },
            executed: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            executed_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            outcome: {
                type: DataTypes.JSONB,
                allowNull: true
            },
            success_rating: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            agent_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },
            agent_version: {
                type: DataTypes.STRING(20),
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'AGIDecision',
            tableName: 'agi_decisions',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        AGIDecision.belongsTo(models.Inventory, {
            foreignKey: 'inventory_id',
            as: 'inventory'
        });
    }
}

module.exports = AGIDecision;
