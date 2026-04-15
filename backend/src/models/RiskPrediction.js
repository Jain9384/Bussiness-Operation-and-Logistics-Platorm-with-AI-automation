const { Model, DataTypes } = require('sequelize');

class RiskPrediction extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            prediction_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },

            category: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            sub_category: DataTypes.STRING(50),

            prediction_horizon: {
                type: DataTypes.DATE,
                allowNull: false
            },
            predicted_risk_score: {
                type: DataTypes.DECIMAL(3, 1),
                allowNull: false
            },
            confidence_interval: DataTypes.JSONB,

            contributing_factors: {
                type: DataTypes.JSONB,
                defaultValue: []
            },
            model_version: DataTypes.STRING(20),

            actual_risk_id: DataTypes.UUID,
            prediction_accuracy: DataTypes.DECIMAL(3, 2)
        }, {
            sequelize,
            modelName: 'RiskPrediction',
            tableName: 'risk_predictions',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
    }
}

module.exports = RiskPrediction;
