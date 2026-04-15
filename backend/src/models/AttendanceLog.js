const { Model, DataTypes } = require('sequelize');

class AttendanceLog extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            employee_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: { model: 'employees', key: 'id' }
            },
            date: {
                type: DataTypes.DATEONLY,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'Present'
            }
        }, {
            sequelize,
            modelName: 'AttendanceLog',
            tableName: 'employee_attendance',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }

    static associate(models) {
        AttendanceLog.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
    }
}

module.exports = AttendanceLog;
