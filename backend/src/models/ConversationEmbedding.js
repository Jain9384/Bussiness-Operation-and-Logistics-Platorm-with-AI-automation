const { Model, DataTypes } = require('sequelize');

class ConversationEmbedding extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            content: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            embedding: {
                type: DataTypes.ARRAY(DataTypes.FLOAT), // This will be CAST to vector in DB, Sequelize doesn't have a native VECTOR type
                allowNull: false
            },
            metadata: {
                type: DataTypes.JSONB,
                defaultValue: {}
            }
        }, {
            sequelize,
            modelName: 'ConversationEmbedding',
            tableName: 'conversation_embeddings',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        // No associations
    }
}

module.exports = ConversationEmbedding;
