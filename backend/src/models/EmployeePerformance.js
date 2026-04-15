const { Model, DataTypes } = require('sequelize');

class EmployeePerformance extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            employee_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'employees', key: 'employee_id' }
            },
            tasks_completed: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            performance_score: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            }
        }, {
            sequelize,
            modelName: 'EmployeePerformance',
            tableName: 'employee_performance',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        EmployeePerformance.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
    }
}

module.exports = EmployeePerformance;
