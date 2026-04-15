const { Model, DataTypes } = require('sequelize');

class Vehicle extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            vehicle_id: {
                type: DataTypes.TEXT,
                unique: true,
                allowNull: false
            },
            driver_name: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                defaultValue: 'IDLE'
            }
        }, {
            sequelize,
            modelName: 'Vehicle',
            tableName: 'vehicles',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = Vehicle;
