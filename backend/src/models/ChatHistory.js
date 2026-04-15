const { Model, DataTypes } = require('sequelize');

class ChatHistory extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            session_id: {
                type: DataTypes.UUID,
                allowNull: true,
                comment: 'Groups messages into a conversation'
            },
            message: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            query: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            response: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            intent: {
                type: DataTypes.STRING(100),
                allowNull: true,
                comment: 'Detected intent: risk_analysis, sales_forecast, etc.'
            },
            language: {
                type: DataTypes.STRING(10),
                defaultValue: 'en'
            },
            is_edited: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            user_message: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            ai_response: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            created_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            }
        }, {
            sequelize,
            modelName: 'ChatHistory',
            tableName: 'chat_history',
            timestamps: false
        });
    }

    static associate(models) {
        // No strict FK constraint - user_id is optional
    }
}

module.exports = ChatHistory;
