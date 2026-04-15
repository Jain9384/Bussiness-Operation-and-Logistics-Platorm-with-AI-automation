const { Model, DataTypes } = require('sequelize');

class OrderRiskAssessment extends Model {
    static init(sequelize) {
        return super.init({
            assessment_id: {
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
            overall_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: false,
            },
            fraud_probability: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true,
            },
            credit_risk: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true,
            },
            fulfillment_risk: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true,
            },
            risk_factors: {
                type: DataTypes.JSONB,
                allowNull: false,
            },
            ml_features: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            recommendation: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            suggested_action: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            auto_approve: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            hold_reason: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            model_version: {
                type: DataTypes.STRING(20),
                allowNull: true,
            }
        }, {
            sequelize,
            tableName: 'order_risk_assessments',
            timestamps: true,
            createdAt: 'assessed_at',
            updatedAt: false,
            modelName: 'OrderRiskAssessment'
        });
    }

    static associate(models) {
        OrderRiskAssessment.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = OrderRiskAssessment;
