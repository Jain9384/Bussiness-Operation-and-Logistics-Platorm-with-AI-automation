const { Model, DataTypes } = require('sequelize');

/**
 * PredictionFeedback Model
 * 
 * Captures user corrections to AI predictions.
 * Used to 'retrain' the model by adjusting algorithm weights.
 */
class PredictionFeedback extends Model {
    static init(sequelize) {
        return super.init({
            feedback_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            prediction_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                comment: 'Reference to the SalesPrediction ID'
            },
            product_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            actual_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
                comment: 'The real value observed (if applicable)'
            },
            user_correction: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
                comment: 'The value the user believes is correct'
            },
            feedback_text: {
                type: DataTypes.TEXT,
                allowNull: true,
                comment: 'Optional explanation from user'
            },
            feedback_type: {
                type: DataTypes.STRING(30),
                defaultValue: 'correction'
            },
            applied_to_model: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                comment: 'Whether this feedback has been used to update model weights'
            }
        }, {
            sequelize,
            modelName: 'PredictionFeedback',
            tableName: 'prediction_feedback',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        this.belongsTo(models.SalesPrediction, {
            foreignKey: 'prediction_id',
            as: 'prediction'
        });
        this.belongsTo(models.Inventory, {
            foreignKey: 'product_id',
            as: 'product'
        });
    }
}

module.exports = PredictionFeedback;
