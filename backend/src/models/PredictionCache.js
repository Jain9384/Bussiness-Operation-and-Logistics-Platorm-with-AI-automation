const { Model, DataTypes } = require('sequelize');

class PredictionCache extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            model_id: {
                type: DataTypes.UUID,
                references: { model: 'prediction_models', key: 'id' }
            },
            type: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            result: {
                type: DataTypes.JSONB,
                defaultValue: {}
            }
        }, {
            sequelize,
            modelName: 'PredictionCache',
            tableName: 'prediction_cache',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        PredictionCache.belongsTo(models.PredictionModel, { foreignKey: 'model_id', as: 'model' });
    }
}

module.exports = PredictionCache;
