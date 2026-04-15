const { Model, DataTypes } = require('sequelize');

class RiskMetric extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            metric_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            metric_date: {
                type: DataTypes.DATEONLY,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            metric_hour: {
                type: DataTypes.INTEGER,
                validate: { min: 0, max: 23 }
            },

            overall_risk_score: DataTypes.DECIMAL(3, 1),
            active_risks_count: DataTypes.INTEGER,
            critical_risks_count: DataTypes.INTEGER,
            high_priority_count: DataTypes.INTEGER,

            category_breakdown: DataTypes.JSONB,
            trend_direction: DataTypes.STRING(10)
        }, {
            sequelize,
            modelName: 'RiskMetric',
            tableName: 'risk_metrics',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
    }
}

module.exports = RiskMetric;
