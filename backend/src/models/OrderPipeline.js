const { Model, DataTypes } = require('sequelize');

class OrderPipeline extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            status: {
                type: DataTypes.TEXT,
                allowNull: false
            }
        }, {
            sequelize,
            modelName: 'OrderPipeline',
            tableName: 'order_pipeline',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        OrderPipeline.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = OrderPipeline;
