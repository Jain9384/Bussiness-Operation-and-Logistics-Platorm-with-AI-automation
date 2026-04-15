const { Model, DataTypes } = require('sequelize');

class RealTimeAlert extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            module: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            message: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            severity: {
                type: DataTypes.TEXT,
                allowNull: false
            }
        }, {
            sequelize,
            modelName: 'RealTimeAlert',
            tableName: 'real_time_alerts',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = RealTimeAlert;
