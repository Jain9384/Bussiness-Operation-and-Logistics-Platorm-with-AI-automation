const { Model, DataTypes } = require('sequelize');

/**
 * RiskRecord Model
 * Stores detected risks with scoring and metadata
 */

class RiskRecord extends Model {
    static init(sequelize, Sequelize) {
        return super.init({
            risk_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            risk_type: {
                type: DataTypes.STRING(100),
                allowNull: false,
                comment: 'Type of risk detected'
            },
            raw_score: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                comment: 'Original calculated score before normalization'
            },
            normalized_score: {
                type: DataTypes.DECIMAL(3, 1),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Normalized risk score (0.0 - 10.0)'
            },
            severity: {
                type: DataTypes.STRING(20),
                allowNull: false,
                comment: 'Risk severity classification'
            },
            reference_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                comment: 'ID of related entity (order, product, etc.)'
            },
            reference_type: {
                type: DataTypes.STRING(50),
                allowNull: true,
                comment: 'Type of referenced entity'
            },
            risk_factors: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed breakdown of risk factors'
            },
            source_job_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                comment: 'ID of monitoring job that detected this risk'
            },
            detected_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                comment: 'When risk was first detected'
            },
            resolved_at: {
                type: DataTypes.DATE,
                allowNull: true,
                comment: 'When risk was resolved (null if active)'
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'active',
                comment: 'Current status of risk'
            },
            is_advisory: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
                comment: 'Decision support flag - no auto-actions'
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
                comment: 'ID of user who created/triggered the order'
            }
        }, {
            sequelize,
            tableName: 'risk_records',
            timestamps: true,
            underscored: true,
            indexes: [
                { fields: ['risk_type'] },
                { fields: ['severity'] },
                { fields: ['status'] },
                { fields: ['detected_at'] },
                { fields: ['normalized_score'] },
                { fields: ['reference_id', 'reference_type'] },
                { fields: ['source_job_id'] }
            ]
        });
    }

    static associate(models) {
        // RiskRecord can trigger Alerts
        RiskRecord.hasMany(models.Alert, {
            foreignKey: 'risk_id',
            as: 'alerts'
        });

        RiskRecord.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'user'
        });
    }

    /**
     * Helper: Classify severity from normalized score
     */
    static classifySeverity(normalizedScore) {
        if (normalizedScore >= 9.0) return 'CRITICAL';
        if (normalizedScore >= 7.0) return 'high';
        if (normalizedScore >= 4.0) return 'medium';
        return 'low';
    }

    /**
     * Helper: Get color for severity
     */
    static getSeverityColor(severity) {
        const colors = {
            low: 'green',
            medium: 'yellow',
            high: 'orange',
            CRITICAL: 'red'
        };
        return colors[severity] || 'gray';
    }

    /**
     * Helper: Check if risk is still active
     */
    isActive() {
        return this.status === 'active' && this.resolved_at === null;
    }

    /**
     * Helper: Calculate risk age in hours
     */
    getAgeInHours() {
        const now = new Date();
        const detected = new Date(this.detected_at);
        return (now - detected) / (1000 * 60 * 60);
    }
}

module.exports = RiskRecord;
