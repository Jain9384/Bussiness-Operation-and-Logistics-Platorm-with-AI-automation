const { Model, DataTypes } = require('sequelize');

class Inventory extends Model {
    static init(sequelize) {
        return super.init({
            inventory_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            product_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },
            sku: {
                type: DataTypes.STRING(50),
                allowNull: false,
                unique: true
            },
            location: {
                type: DataTypes.STRING(255),
                allowNull: true
            },
            current_stock: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            available_quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            reserved_quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            quantity: {
                type: DataTypes.VIRTUAL,
                get() {
                    return this.getDataValue('current_stock');
                },
                set(value) {
                    this.setDataValue('current_stock', value);
                }
            },
            reorder_threshold: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 10
            },
            auto_reorder_enabled: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00
            },
            gst: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00
            },
            final_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00
            },
            cost: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
                defaultValue: 0.00
            },
            supplier_name: {
                type: DataTypes.STRING(255),
                allowNull: true,
                defaultValue: 'Unknown Supplier'
            },
            demand_forecast: {
                type: DataTypes.JSONB,
                allowNull: true,
                defaultValue: {}
            },
            seasonality_factor: {
                type: DataTypes.DECIMAL(3, 2),
                allowNull: true,
                defaultValue: 1.00
            },
            lead_time_days: {
                type: DataTypes.INTEGER,
                allowNull: true,
                defaultValue: 7
            },
            status: {
                type: DataTypes.STRING(50),
                allowNull: true,
                defaultValue: 'In Stock'
            },
            embedding: {
                type: DataTypes.JSONB,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'Inventory',
            tableName: 'inventory',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            hooks: {
                beforeSave: (inventory) => {
                    const threshold = inventory.reorder_threshold !== undefined ? inventory.reorder_threshold : 10;
                    inventory.status = inventory.current_stock <= threshold ? 'Low Stock' : 'In Stock';
                    if (inventory.current_stock <= 0) inventory.status = 'Out of Stock';

                    // Automatic calculation for GST (18%) and Final Price
                    if (inventory.price !== undefined) {
                        const price = parseFloat(inventory.price) || 0;
                        inventory.gst = parseFloat((price * 0.18).toFixed(2));
                        inventory.final_price = parseFloat((price + inventory.gst).toFixed(2));
                    }
                },
                afterCreate: async (inventory) => {
                    try {
                        const syncService = require('../services/syncService');
                        syncService.notifyDataChange('STOCK_CREATED', { inventoryId: inventory.inventory_id || inventory.id });
                    } catch (err) { }
                },
                afterUpdate: async (inventory) => {
                    try {
                        const syncService = require('../services/syncService');
                        syncService.notifyDataChange('STOCK_UPDATED', { 
                            inventoryId: inventory.inventory_id || inventory.id,
                            currentStock: inventory.current_stock,
                            status: inventory.status
                        });
                    } catch (err) { }
                }
            }
        });
    }

    static associate(models) {
        // Inventory has many ProductRiskAssessments
        Inventory.hasMany(models.ProductRiskAssessment, {
            foreignKey: 'product_id',
            as: 'riskAssessments'
        });
    }
}

module.exports = Inventory;
