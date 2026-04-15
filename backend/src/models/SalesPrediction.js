const { Model, DataTypes } = require('sequelize');

class SalesPrediction extends Model {
    static init(sequelize) {
        return super.init({
            prediction_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            prediction_type: {
                type: DataTypes.STRING(50),
                allowNull: false,
                comment: 'Type of prediction being made'
            },
            target_date: {
                type: DataTypes.DATEONLY,
                allowNull: false,
                comment: 'Date this prediction is for'
            },
            product_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: 'inventory_assets',
                    key: 'id'
                },
                comment: 'Specific product (null for overall predictions)'
            },
            predicted_quantity: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                comment: 'Forecasted sales quantity or reorder amount'
            },
            confidence_score: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: false,
                validate: {
                    min: 0,
                    max: 100
                },
                comment: 'Confidence level (0-100) based on data quality and historical accuracy'
            },
            prediction_method: {
                type: DataTypes.STRING(50),
                allowNull: false,
                comment: 'Algorithm used: exponential_smoothing, linear_trend, moving_average, ensemble'
            },
            data_window_days: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 30,
                comment: 'Number of days of historical data used for this prediction'
            },
            actual_quantity: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
                comment: 'Actual sales after target_date (filled retrospectively)'
            },
            accuracy_score: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true,
                comment: 'Calculated accuracy after actual data available (MAPE)'
            },
            is_advisory: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
                comment: 'True = decision support only, False = can be automated'
            },
            metadata: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed prediction data: algorithm params, feature values, confidence breakdown'
            }
        }, {
            sequelize,
            modelName: 'SalesPrediction',
            tableName: 'sales_predictions',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            indexes: [
                {
                    fields: ['prediction_type', 'target_date', 'product_id'],
                    unique: true,
                    name: 'idx_unique_prediction'
                },
                {
                    fields: ['product_id', 'target_date'],
                    name: 'idx_product_date'
                },
                {
                    fields: ['confidence_score'],
                    name: 'idx_confidence'
                },
                {
                    fields: ['target_date'],
                    name: 'idx_target_date'
                }
            ]
        });
    }

    static associate(models) {
        this.belongsTo(models.Inventory, {
            foreignKey: 'product_id',
            as: 'product'
        });
    }

    /**
     * Calculate prediction error (MAPE - Mean Absolute Percentage Error)
     */
    calculateAccuracy() {
        if (!this.actual_quantity || this.actual_quantity === 0) {
            return null;
        }

        const error = Math.abs(this.predicted_quantity - this.actual_quantity);
        const mape = (error / this.actual_quantity) * 100;

        // Convert MAPE to accuracy score (100 - MAPE)
        return Math.max(0, 100 - mape);
    }

    /**
     * Check if prediction was accurate within threshold
     */
    isAccurate(threshold = 20) {
        const accuracy = this.calculateAccuracy();
        return accuracy !== null && accuracy >= (100 - threshold);
    }
}

module.exports = SalesPrediction;
