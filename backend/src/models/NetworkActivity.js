const { Model, DataTypes } = require('sequelize');

class NetworkActivity extends Model {
    static init(sequelize) {
        return super.init({
            activity_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            avg_response_time_ms: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            requests_per_minute: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            error_rate: {
                type: DataTypes.NUMERIC,
                defaultValue: 0
            },
            traffic_status: {
                type: DataTypes.TEXT,
                defaultValue: 'Stable'
            }
        }, {
            sequelize,
            modelName: 'NetworkActivity',
            tableName: 'network_activity',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }
}

module.exports = NetworkActivity;
