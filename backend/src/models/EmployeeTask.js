const { Model, DataTypes } = require('sequelize');

class EmployeeTask extends Model {
    static init(sequelize) {
        return super.init({
            task_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            employee_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'employees', key: 'employee_id' }
            },
            task_type: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            reference_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            assigned_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            },
            started_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            completed_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            estimated_duration: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            actual_duration: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'assigned'
            },
            efficiency_rating: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            quality_rating: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            ai_priority_score: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'EmployeeTask',
            tableName: 'employee_tasks',
            timestamps: false,
            indexes: [
                { fields: ['employee_id'] },
                { fields: ['status'] }
            ]
        });
    }

    static associate(models) {
        EmployeeTask.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
    }
}

module.exports = EmployeeTask;
