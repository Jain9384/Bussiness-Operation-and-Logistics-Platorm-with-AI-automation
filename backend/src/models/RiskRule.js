const { Model, DataTypes } = require('sequelize');

class RiskRule extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            rule_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            rule_name: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true
            },
            category: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            sub_category: DataTypes.STRING(50),

            condition_type: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            condition_config: {
                type: DataTypes.JSONB,
                allowNull: false
            },

            auto_mitigate: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            mitigation_action: DataTypes.STRING(100),
            requires_approval: {
                type: DataTypes.BOOLEAN,
                defaultValue: true
            },

            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true
            }
        }, {
            sequelize,
            modelName: 'RiskRule',
            tableName: 'risk_rules',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
    }
}

module.exports = RiskRule;
