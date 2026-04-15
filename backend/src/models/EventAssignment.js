const { Model, DataTypes } = require('sequelize');

class EventAssignment extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            assignment_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            event_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'events',
                    key: 'event_id'
                }
            },
            employee_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'employees',
                    key: 'employee_id'
                }
            },
            role: {
                type: DataTypes.STRING(100),
                allowNull: true
            },
            status: {
                type: DataTypes.STRING(20),
                defaultValue: 'assigned'
            },
            assigned_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'EventAssignment',
            tableName: 'event_assignments',
            timestamps: false, // No standard created_at/updated_at columns in schema
        });
    }

    static associate(models) {
        // defined in Employee and Event belongsToMany
    }
}

module.exports = EventAssignment;
