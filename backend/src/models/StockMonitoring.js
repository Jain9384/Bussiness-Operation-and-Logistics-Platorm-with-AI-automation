const { Model, DataTypes } = require('sequelize');

class StockMonitoring extends Model {
    static init(sequelize) {
        return super.init({
            stock_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            inventory_id: {
                type: DataTypes.UUID,
                allowNull: true
            },
            item_name: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            current_stock: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            threshold: {
                type: DataTypes.INTEGER,
                defaultValue: 10
            },
            alert_threshold_crossed: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            }
        }, {
            sequelize,
            modelName: 'StockMonitoring',
            tableName: 'stock_monitoring',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }
}

module.exports = StockMonitoring;
