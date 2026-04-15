const { Model, DataTypes } = require('sequelize');

class OrderRiskEmbedding extends Model {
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
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            embedding: {
                type: DataTypes.ARRAY(DataTypes.FLOAT), 
                allowNull: false
            },
            metadata: {
                type: DataTypes.JSONB,
                defaultValue: {}
            }
        }, {
            sequelize,
            modelName: 'OrderRiskEmbedding',
            tableName: 'order_risk_embeddings',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        OrderRiskEmbedding.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = OrderRiskEmbedding;
