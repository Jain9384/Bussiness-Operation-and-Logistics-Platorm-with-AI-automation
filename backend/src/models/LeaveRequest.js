const { Model, DataTypes } = require('sequelize');

class LeaveRequest extends Model {
    static init(sequelize) {
        return super.init({
            leave_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            employee_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'employees', key: 'employee_id' }
            },
            leave_type: {
                type: DataTypes.STRING(30),
                allowNull: false
            },
            start_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            end_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            days_requested: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            reason: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            supporting_documents: {
                type: DataTypes.JSONB,
                defaultValue: []
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'pending'
            },
            // AI Decision Support
            ai_recommendation: {
                type: DataTypes.STRING(30),
                allowNull: true
            },
            ai_confidence: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            staffing_impact_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            approved_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: { model: 'employees', key: 'employee_id' }
            },
            approved_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            rejection_reason: {
                type: DataTypes.TEXT,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'LeaveRequest',
            tableName: 'leave_requests',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false,
            indexes: [
                { fields: ['employee_id'] },
                { fields: ['status'] }
            ]
        });
    }

    static associate(models) {
        LeaveRequest.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
        LeaveRequest.belongsTo(models.Employee, { foreignKey: 'approved_by', as: 'approver' });
    }
}

module.exports = LeaveRequest;
