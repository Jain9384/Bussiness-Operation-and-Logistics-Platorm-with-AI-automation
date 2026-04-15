const { Model, DataTypes } = require('sequelize');

class LogisticsPerformance extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                field: 'performance_id'
            },

            on_time_deliveries: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            total_deliveries: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            avg_delivery_time_minutes: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            performance_score: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            },
            date: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                field: 'date'
            }

        }, {
            sequelize,
            modelName: 'LogisticsPerformance',
            tableName: 'logistics_performance',
            timestamps: false
        });

    }
}

module.exports = LogisticsPerformance;
