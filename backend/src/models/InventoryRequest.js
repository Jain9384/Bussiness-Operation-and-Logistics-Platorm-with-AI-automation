const { DataTypes } = require('sequelize');

module.exports = {
    init: (sequelize) => {
        return sequelize.define('InventoryRequest', {
            request_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            supplier_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            product_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            priority: {
                type: DataTypes.STRING(20),
                defaultValue: 'Medium'
            },
            deadline: {
                type: DataTypes.DATE,
                allowNull: false
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'pending'
            }
        }, {
            tableName: 'inventory_requests',
            timestamps: true,
            underscored: true
        });
    }
};
