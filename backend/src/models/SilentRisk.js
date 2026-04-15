const { Model, DataTypes } = require('sequelize');

class SilentRisk extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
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
                defaultValue: {}
            },
            detected_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            }
        }, {
            sequelize,
            modelName: 'SilentRisk',
            tableName: 'anomaly_detection',
            timestamps: false
        });
    }

    static associate(models) {
        // Generic reference
    }
}

module.exports = SilentRisk;
