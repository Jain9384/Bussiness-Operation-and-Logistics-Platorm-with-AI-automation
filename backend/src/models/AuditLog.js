const { Model, DataTypes } = require('sequelize');

class AuditLog extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                field: 'audit_id' // Map to the actual column name
            },
            user_id: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            domain: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            principal_agent: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            user_role: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            operation: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            reference_id: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            payload: {
                type: DataTypes.JSONB,
                defaultValue: {}
            },
            timestamp: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            }
        }, {
            sequelize,
            modelName: 'AuditLog',
            tableName: 'audit_logs',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            hooks: {
                beforeUpdate: () => {
                    throw new Error('Audit logs are immutable and cannot be updated.');
                },
                beforeDestroy: () => {
                    throw new Error('Audit logs are immutable and cannot be deleted.');
                }
            }
        });
    }
}

module.exports = AuditLog;
