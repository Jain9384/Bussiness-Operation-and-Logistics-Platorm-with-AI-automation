const { Model, DataTypes } = require('sequelize');

class Cart extends Model {
    static init(sequelize) {
        return super.init({
            cart_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'user_id'
                }
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'active'
            }
        }, {
            sequelize,
            modelName: 'Cart',
            tableName: 'carts',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        Cart.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Cart.hasMany(models.CartProduct, { foreignKey: 'cart_id', as: 'items' });
    }
}

module.exports = Cart;
