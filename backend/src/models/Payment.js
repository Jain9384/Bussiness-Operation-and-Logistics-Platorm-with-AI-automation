const { Model, DataTypes } = require('sequelize');

class Payment extends Model {
    static init(sequelize) {
        return super.init({
            payment_id: {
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
                }
            },
            payment_method: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            payment_status: {
                type: DataTypes.STRING(30),
                defaultValue: 'pending',
            },
            amount: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
            },
            currency: {
                type: DataTypes.STRING(3),
                defaultValue: 'USD',
            },
            transaction_id: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            gateway_response: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            fraud_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true,
            },
            risk_level: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
            avs_result: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
            cvv_result: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
            processed_at: {
                type: DataTypes.DATE,
                allowNull: true,
            }
        }, {
            sequelize,
            tableName: 'payments',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false,
            modelName: 'Payment'
        });
    }

    static associate(models) {
        Payment.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = Payment;
