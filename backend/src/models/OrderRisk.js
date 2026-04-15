const { Model, DataTypes } = require('sequelize');

class OrderRisk extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            risk_score: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            risk_level: {
                type: DataTypes.STRING(20), // "HIGH", "MEDIUM", "LOW", "CRITICAL"
                allowNull: false
            },
            reasons: {
                type: DataTypes.JSONB, // Array of strings e.g. ["Out of stock", "Bad weather"]
                defaultValue: []
            },
            delay_probability: {
                type: DataTypes.INTEGER, 
                allowNull: false,
                defaultValue: 0
            }
        }, {
            sequelize,
            tableName: 'order_risks',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'OrderRisk'
        });
    }

    static associate(models) {
        // Safe mapping
        if (models.Order) {
            OrderRisk.belongsTo(models.Order, { foreignKey: 'order_id', targetKey: 'id', as: 'order' });
        }
    }
}

module.exports = OrderRisk;
