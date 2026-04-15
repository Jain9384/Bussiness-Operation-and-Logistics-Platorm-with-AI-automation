const { Model, DataTypes } = require('sequelize');

class CustomerFeedback extends Model {
    static init(sequelize) {
        return super.init({
            feedback_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: true
            },
            rating: {
                type: DataTypes.NUMERIC,
                defaultValue: 5
            },
            feedback_text: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            delivery_experience: {
                type: DataTypes.TEXT,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'CustomerFeedback',
            tableName: 'customer_feedback',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }
}

module.exports = CustomerFeedback;
