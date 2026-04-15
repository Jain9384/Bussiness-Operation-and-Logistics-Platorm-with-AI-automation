const { Model, DataTypes } = require('sequelize');

class QALogs extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            question: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            answer: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            confidence: {
                type: DataTypes.NUMERIC,
                allowNull: true
            },
            sources: {
                type: DataTypes.JSONB,
                defaultValue: []
            }
        }, {
            sequelize,
            modelName: 'QALogs',
            tableName: 'qa_logs',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        // No associations
    }
}

module.exports = QALogs;
