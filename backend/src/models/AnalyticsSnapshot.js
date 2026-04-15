const { Model, DataTypes } = require('sequelize');

class AnalyticsSnapshot extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            total_inventory_value: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            },
            total_orders: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            total_employees: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            total_risks: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            }
        }, {
            sequelize,
            modelName: 'AnalyticsSnapshot',
            tableName: 'analytics_snapshots',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = AnalyticsSnapshot;
