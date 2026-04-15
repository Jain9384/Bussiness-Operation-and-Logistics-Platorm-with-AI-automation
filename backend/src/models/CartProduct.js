const { Model, DataTypes } = require('sequelize');

class CartProduct extends Model {
    static init(sequelize) {
        return super.init({
            cart_product_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            cart_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'carts',
                    key: 'cart_id'
                }
            },
            inventory_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'inventory',
                    key: 'inventory_id'
                }
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                validate: {
                    min: 1
                }
            },
            unit_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true // Can be populated from Inventory if needed, or snapshot
            },
            is_bulk_warning: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            }
        }, {
            sequelize,
            modelName: 'CartProduct',
            tableName: 'cart_products',
            timestamps: true,
            createdAt: 'added_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        CartProduct.belongsTo(models.Cart, { foreignKey: 'cart_id', as: 'cart' });
        CartProduct.belongsTo(models.Inventory, { foreignKey: 'inventory_id', as: 'inventory_item' });
    }
}

module.exports = CartProduct;
