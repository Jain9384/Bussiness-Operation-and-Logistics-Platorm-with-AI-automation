const { Model, DataTypes } = require('sequelize');

class KnowledgeBase extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            category: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            content: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            embedding_id: {
                type: DataTypes.UUID,
                allowNull: true
            },
            metadata: {
                type: DataTypes.JSONB,
                defaultValue: {}
            }
        }, {
            sequelize,
            modelName: 'KnowledgeBase',
            tableName: 'knowledge_base',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        // No associations
    }
}

module.exports = KnowledgeBase;
