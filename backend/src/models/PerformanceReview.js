const { Model, DataTypes } = require('sequelize');

class PerformanceReview extends Model {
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
            modelName: 'PerformanceReview',
            tableName: 'employee_performance',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        PerformanceReview.belongsTo(models.Employee, { foreignKey: 'employee_id', as: 'employee' });
    }
}

module.exports = PerformanceReview;
