const { Model, DataTypes } = require('sequelize');

class RiskMitigation extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            mitigation_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            risk_id: {
                type: DataTypes.UUID,
                allowNull: false
            },

            mitigation_type: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            action_taken: {
                type: DataTypes.STRING(255),
                allowNull: false
            },
            action_details: DataTypes.JSONB,

            executed_by: DataTypes.UUID,
            executed_at: DataTypes.DATE,
            execution_status: {
                type: DataTypes.STRING(20),
                defaultValue: 'pending'
            },
            execution_result: DataTypes.JSONB,

            effectiveness_score: DataTypes.INTEGER,
            resolved_risk: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },

            ai_recommended: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            ai_confidence: DataTypes.DECIMAL(3, 2),
            expected_outcome: DataTypes.TEXT,
            actual_outcome: DataTypes.TEXT
        }, {
            sequelize,
            modelName: 'RiskMitigation',
            tableName: 'risk_mitigations',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        this.belongsTo(models.UnifiedRisk, { foreignKey: 'risk_id', as: 'risk' });
    }
}

module.exports = RiskMitigation;
