const { DataTypes } = require('sequelize');

module.exports = {
    init: (sequelize) => {
        return sequelize.define('PurchaseOrder', {
            po_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            po_number: {
                type: DataTypes.STRING,
                unique: true,
                allowNull: false
            },
            supplier_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'new'
            },
            amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false
            },
            asset_category: {
                type: DataTypes.STRING,
                allowNull: false
            },
            deadline: {
                type: DataTypes.DATE,
                allowNull: false
            },
            notes: DataTypes.TEXT
        }, {
            tableName: 'purchase_orders',
            timestamps: true,
            underscored: true
        });
    }
};
