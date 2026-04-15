const { Model, DataTypes } = require('sequelize');

class SupplierPerformance extends Model {
    static init(sequelize) {
        return super.init({
            performance_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
/* supplier_id has been removed as it does not exist in the physical schema yet */
            supplier_name: {
                type: DataTypes.STRING(255),
                allowNull: false
            },
            total_orders: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            on_time_deliveries: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            quality_score: {
                type: DataTypes.DECIMAL(3, 2),
                defaultValue: 5.00
            },
            avg_lead_time: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true
            },
            price_volatility: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true
            },
            reliability_score: {
                type: DataTypes.DECIMAL(3, 2),
                defaultValue: 1.00
            },
            risk_category: {
                type: DataTypes.STRING(20),
                defaultValue: 'low'
            },
            last_order_date: {
                type: DataTypes.DATE,
                allowNull: true
            },
            last_evaluation_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            },
            performance_history: {
                type: DataTypes.JSONB,
                defaultValue: []
            },
            seasonal_reliability: {
                type: DataTypes.JSONB,
                defaultValue: {}
            }
        }, {
            sequelize,
            modelName: 'SupplierPerformance',
            tableName: 'supplier_performance',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }
}

module.exports = SupplierPerformance;
