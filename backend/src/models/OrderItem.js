const { Model, DataTypes } = require('sequelize');

class OrderItem extends Model {
    static init(sequelize) {
        return super.init({
            item_id: {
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
            inventory_item_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: 'inventory_assets',
                    key: 'id'
                }
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            unit_price: {
                type: DataTypes.NUMERIC,
                allowNull: false
            },
            sku: {
                type: DataTypes.STRING(100),
                allowNull: true // We will populate it from asset
            },
            product_name: {
                type: DataTypes.STRING(255),
                allowNull: true
            },
            total_price: {
                type: DataTypes.NUMERIC,
                allowNull: false
            }
        }, {
            sequelize,
            tableName: 'order_items',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false,
            modelName: 'OrderItem'
        });
    }

    static associate(models) {
        OrderItem.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
        OrderItem.belongsTo(models.InventoryAsset, { foreignKey: 'inventory_item_id', as: 'asset' });
    }
}

module.exports = OrderItem;
