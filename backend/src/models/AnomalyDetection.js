const { Model, DataTypes } = require('sequelize');

class AnomalyDetection extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            module: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            anomaly_score: {
                type: DataTypes.NUMERIC,
                allowNull: false
            },
            details: {
                type: DataTypes.JSONB,
                allowNull: true
            },
            detected_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            }
        }, {
            sequelize,
            modelName: 'AnomalyDetection',
            tableName: 'anomaly_detection',
            timestamps: false
        });
    }
}

module.exports = AnomalyDetection;
