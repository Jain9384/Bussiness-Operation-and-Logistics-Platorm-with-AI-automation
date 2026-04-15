const { Model, DataTypes } = require('sequelize');

class Tracking extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            shipment_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'shipments', key: 'shipment_id' }
            },
            location: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            status: {
                type: DataTypes.TEXT,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'Tracking',
            tableName: 'tracking',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        Tracking.belongsTo(models.Shipment, { foreignKey: 'shipment_id', as: 'shipment' });
    }
}

module.exports = Tracking;
