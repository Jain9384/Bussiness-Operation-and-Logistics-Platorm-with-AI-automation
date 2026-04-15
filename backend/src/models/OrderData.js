const { Model, DataTypes } = require('sequelize');

class OrderData extends Model {
    static init(sequelize) {
        return super.init({
            order_data_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            available_qty: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            revenue: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: true
            },
            customer_type: {
                type: DataTypes.STRING(50),
                allowNull: true
            },
            stock_level: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            lead_time_days: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            circle_time_days: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            shipping_carrier: {
                type: DataTypes.STRING(100),
                allowNull: true
            },
            shipping_cost: {
                type: DataTypes.DECIMAL(10, 4),
                allowNull: true
            },
            supplier_location: {
                type: DataTypes.STRING(100),
                allowNull: true
            },
            route: {
                type: DataTypes.STRING(50),
                allowNull: true
            },
            lead_time_product: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            manufacture_lead_time: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0
                }
            },
            inspection_status: {
                type: DataTypes.STRING(50),
                allowNull: true,
                validate: {
                    isIn: [['Pending', 'Fail', 'Pass']]
                }
            },
            defect_rate: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true,
                validate: {
                    min: 0,
                    max: 100
                }
            },
            transport_mode: {
                type: DataTypes.STRING(50),
                allowNull: true,
                validate: {
                    isIn: [['Air', 'Road', 'Sea']]
                }
            },
            costs: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'OrderData',
            tableName: 'orders_data',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        // Add associations if needed in the future
    }
}

module.exports = OrderData;
