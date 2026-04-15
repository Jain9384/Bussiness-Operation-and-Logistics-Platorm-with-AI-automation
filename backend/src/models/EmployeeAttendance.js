const { Model, DataTypes } = require('sequelize');

class EmployeeAttendance extends Model {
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
            date: {
                type: DataTypes.DATEONLY,
                defaultValue: DataTypes.NOW
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'Present'
            }
        }, {
            sequelize,
            modelName: 'EmployeeAttendance',
            tableName: 'employee_attendance',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        EmployeeAttendance.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
    }
}

module.exports = EmployeeAttendance;
