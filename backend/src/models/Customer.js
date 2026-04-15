const { Model, DataTypes } = require('sequelize');

class Customer extends Model {
    static init(sequelize) {
        return super.init({
            customer_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            customer_code: {
                type: DataTypes.STRING(50),
                unique: true,
                allowNull: false,
            },
            first_name: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            last_name: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING(255),
                unique: true,
                allowNull: false,
            },
            phone: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
            company_name: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'active',
            },
            billing_address: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {}
            }
        }, {
            sequelize,
            tableName: 'customers',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'Customer'
        });
    }

    static associate(models) {
        Customer.hasMany(models.Order, { foreignKey: 'customer_id', as: 'orders' });
    }
}

module.exports = Customer;
