const { Model, DataTypes } = require('sequelize');

class StockMovement extends Model {
    static init(sequelize) {
        return super.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            asset_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'inventory_assets',
                    key: 'id'
                }
            },
            type: {
                type: DataTypes.ENUM('IN', 'OUT'),
                allowNull: false
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            movement_date: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            },
            remarks: {
                type: DataTypes.TEXT,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'StockMovement',
            tableName: 'inventory_movements',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: false
        });
    }
}

module.exports = StockMovement;
