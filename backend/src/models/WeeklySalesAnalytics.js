const { Model, DataTypes } = require('sequelize');

class WeeklySalesAnalytics extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            week_start: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            total_orders: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            total_sales: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            },
            growth_rate: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            }
        }, {
            sequelize,
            modelName: 'WeeklySalesAnalytics',
            tableName: 'weekly_sales_analytics',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = WeeklySalesAnalytics;
