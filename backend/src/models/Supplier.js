const { Model, DataTypes } = require('sequelize');

class Supplier extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            supplier_code: {
                type: DataTypes.STRING(50),
                unique: true,
                allowNull: false,
            },
            name: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            category: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'active',
            }
        }, {
            sequelize,
            tableName: 'suppliers',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'Supplier'
        });
    }

    static associate(models) {
        // Suppliers can be associated with InventoryAssets later
    }
}

module.exports = Supplier;
