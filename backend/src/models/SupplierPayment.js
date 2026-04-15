const { DataTypes } = require('sequelize');

module.exports = {
    init: (sequelize) => {
        return sequelize.define('SupplierPayment', {
            payment_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            invoice_id: {
                type: DataTypes.STRING,
                unique: true,
                allowNull: false
            },
            supplier_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'pending'
            },
            due_date: {
                type: DataTypes.DATE,
                allowNull: false
            },
            paid_at: DataTypes.DATE
        }, {
            tableName: 'supplier_payments',
            timestamps: true,
            underscored: true
        });
    }
};
