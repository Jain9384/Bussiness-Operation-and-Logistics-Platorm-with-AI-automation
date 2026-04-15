const { Model, DataTypes } = require('sequelize');

class Employee extends Model {
    static init(sequelize) {
        return super.init({
            employee_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'user_id'
                }
            },
            employee_code: {
                type: DataTypes.STRING(50),
                unique: true,
                allowNull: false
            },
            first_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },
            last_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },
            email: { 
                type: DataTypes.STRING(255), 
                allowNull: false, 
                unique: true 
            },
            phone: { 
                type: DataTypes.STRING(20) 
            },
            department: {
                type: DataTypes.STRING(100),
                allowNull: true
            },
            position: {
                type: DataTypes.STRING(100),
                allowNull: true
            },
            status: {
                type: DataTypes.STRING(50),
                defaultValue: 'active'
            },
            hire_date: {
                type: DataTypes.DATEONLY,
                allowNull: true
            },
            emergency_contact_name: { 
                type: DataTypes.STRING(255) 
            },
            emergency_contact_phone: { 
                type: DataTypes.STRING(20) 
            },
            // VIRTUAL FIELDS FOR FRONTEND COMPATIBILITY
            name: {
                type: DataTypes.VIRTUAL,
                get() {
                    return `${this.getDataValue('first_name') || ''} ${this.getDataValue('last_name') || ''}`.trim() || 'Unknown';
                }
            },
            role: {
                type: DataTypes.VIRTUAL,
                get() { return this.getDataValue('position'); }
            },
            job_title: {
                type: DataTypes.VIRTUAL,
                get() { return this.getDataValue('position'); }
            },
            joining_date: {
                type: DataTypes.VIRTUAL,
                get() { return this.getDataValue('hire_date'); }
            },
            employment_type: {
                type: DataTypes.VIRTUAL,
                get() { return 'full_time'; } // Default fallback as not in DB
            },
            work_location: {
                type: DataTypes.VIRTUAL,
                get() { return 'HQ'; } // Default fallback
            },
            salary: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: true,
                comment: 'Employee salary'
            },
            availability_status: {
                type: DataTypes.VIRTUAL,
                get() { return (this.getDataValue('status') || '').toLowerCase() === 'active' ? 'available' : 'busy'; }
            }
        }, {
            sequelize,
            modelName: 'Employee',
            tableName: 'employees',
            timestamps: true,
            createdAt: 'created_at',
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            hooks: {
                afterCreate: async (employee, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('EMPLOYEE_CREATED', { id: employee.employee_id }));
                    } catch (e) {
                        console.error('[Employee Hook] afterCreate Trigger failed:', e.message);
                    }
                },
                afterUpdate: async (employee, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('EMPLOYEE_UPDATED', { id: employee.employee_id }));
                    } catch (e) {
                        console.error('[Employee Hook] afterUpdate Trigger failed:', e.message);
                    }
                },
                afterDestroy: async (employee, options) => {
                    try {
                        const syncService = require('../services/syncService');
                        setImmediate(() => syncService.notifyDataChange('EMPLOYEE_DELETED', { id: employee.employee_id }));
                    } catch (e) {
                        console.error('[Employee Hook] afterDestroy Trigger failed:', e.message);
                    }
                }
            }
        });
    }

    static associate(models) {
        Employee.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Employee.hasMany(models.EmployeeAttendance, { foreignKey: 'employee_id', as: 'attendance' });
        Employee.hasMany(models.EmployeePerformance, { foreignKey: 'employee_id', as: 'performance' });
    }
}

module.exports = Employee;
