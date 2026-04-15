const { Model, DataTypes } = require('sequelize');

class PredictionModel extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            model_name: {
                type: DataTypes.TEXT,
                unique: true,
                allowNull: false
            },
            version: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            accuracy_metrics: {
                type: DataTypes.JSONB,
                defaultValue: {}
            },
            last_trained: {
                type: DataTypes.DATE,
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'Active'
            }
        }, {
            sequelize,
            modelName: 'PredictionModel',
            tableName: 'prediction_models',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        // No associations
    }
}

module.exports = PredictionModel;
