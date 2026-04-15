const { Model, DataTypes } = require('sequelize');

class OrderStatusHistory extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'orders',
                    key: 'id',
                },
                onDelete: 'CASCADE',
            },
            stage: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            from_status: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            to_status: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            reason: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            ai_triggered: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            }
        }, {
            sequelize,
            tableName: 'order_pipeline',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'OrderStatusHistory',
        });
    }

    static associate(models) {
        OrderStatusHistory.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = OrderStatusHistory;
