const { Model, DataTypes } = require('sequelize');

class RevenueRecord extends Model {
    static init(sequelize) {
        return super.init({
            record_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            record_type: {
                type: DataTypes.STRING(30),
                allowNull: false,
                comment: 'Type of revenue aggregation (order revenue stored in Order model)'
            },
            reference_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                comment: 'inventory_id for product, category name for category, null for time periods'
            },
            revenue_amount: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: 0.00
            },
            order_count: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
                comment: 'Number of orders in this aggregate'
            },
            period_start: {
                type: DataTypes.DATE,
                allowNull: false,
                comment: 'Start of aggregation period'
            },
            period_end: {
                type: DataTypes.DATE,
                allowNull: false,
                comment: 'End of aggregation period'
            },
            variance_percent: {
                type: DataTypes.DECIMAL(6, 2),
                allowNull: true,
                comment: 'Percentage change from previous period'
            },
            is_anomaly: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                comment: 'True if variance exceeds ±30% threshold'
            },
            forecast_amount: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: true,
                comment: 'Predicted revenue for future periods'
            },
            metadata: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Additional data: avg_order_value, top_products, etc.'
            }
        }, {
            sequelize,
            modelName: 'RevenueRecord',
            tableName: 'revenue_records',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            indexes: [
                {
                    fields: ['record_type', 'period_start'],
                    name: 'idx_revenue_type_period'
                },
                {
                    fields: ['reference_id', 'record_type'],
                    name: 'idx_revenue_reference'
                },
                {
                    fields: ['is_anomaly'],
                    name: 'idx_revenue_anomaly'
                },
                {
                    unique: true,
                    fields: ['record_type', 'reference_id', 'period_start'],
                    name: 'unique_revenue_record'
                }
            ]
        });
    }

    static associate(models) {
        // No direct associations - this is an aggregation table
    }
}

module.exports = RevenueRecord;
