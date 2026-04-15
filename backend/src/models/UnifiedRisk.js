const { Model, DataTypes } = require('sequelize');

class UnifiedRisk extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            risk_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            risk_number: {
                type: DataTypes.STRING(50),
                allowNull: false,
                unique: true
            },
            category: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            sub_category: DataTypes.STRING(50),
            severity: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'medium'
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'active'
            },
            source: {
                type: DataTypes.STRING(50),
                allowNull: false,
                defaultValue: 'real_time'
            },
            source_module: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            source_entity_id: DataTypes.UUID,
            source_entity_type: DataTypes.STRING(50),

            title: {
                type: DataTypes.STRING(255),
                allowNull: false
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            impact_description: DataTypes.TEXT,
            probability: DataTypes.DECIMAL(3, 2),
            impact_score: DataTypes.INTEGER,
            risk_score: {
                type: DataTypes.VIRTUAL,
                get() {
                    const prob = this.getDataValue('probability');
                    const impact = this.getDataValue('impact_score');
                    if (prob != null && impact != null) {
                        return (prob * impact).toFixed(1);
                    }
                    return "5.0";
                }
            },

            detected_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            },
            predicted_at: DataTypes.DATE,
            expires_at: DataTypes.DATE,
            resolved_at: DataTypes.DATE,

            warehouse_location: DataTypes.STRING(100),
            department: DataTypes.STRING(50),
            assigned_to: DataTypes.UUID,

            ai_confidence: DataTypes.DECIMAL(3, 2),
            ai_prediction_horizon: DataTypes.INTEGER,
            ai_anomaly_score: DataTypes.DECIMAL(5, 2),
            ai_recommendations: {
                type: DataTypes.JSONB,
                defaultValue: []
            },

            parent_risk_id: DataTypes.UUID,
            related_risks: {
                type: DataTypes.ARRAY(DataTypes.UUID),
                defaultValue: []
            },
            correlation_score: DataTypes.DECIMAL(3, 2),

            occurrence_count: {
                type: DataTypes.INTEGER,
                defaultValue: 1
            },
            false_positive: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            }
        }, {
            sequelize,
            modelName: 'UnifiedRisk',
            tableName: 'unified_risks',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        this.hasMany(models.RiskMitigation, { foreignKey: 'risk_id', as: 'mitigations' });
    }
}

module.exports = UnifiedRisk;
