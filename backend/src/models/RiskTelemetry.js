const { Model, DataTypes } = require('sequelize');

class RiskTelemetry extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            system_risk_score: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            },
            total_active_risks: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            }
        }, {
            sequelize,
            modelName: 'RiskTelemetry',
            tableName: 'risk_telemetry',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = RiskTelemetry;
