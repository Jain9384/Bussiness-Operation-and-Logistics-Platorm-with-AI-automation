const { Model, DataTypes } = require('sequelize');

class Order extends Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      order_number: {
        type: DataTypes.TEXT,
        unique: true
      },
      customer_name: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      customer_email: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      status: {
        type: DataTypes.TEXT,
        defaultValue: 'Pending'
      },
      total_amount: {
        type: DataTypes.NUMERIC,
        defaultValue: 0
      },
      subtotal: {
        type: DataTypes.NUMERIC,
        defaultValue: 0
      },
      tax_amount: {
        type: DataTypes.NUMERIC,
        defaultValue: 0
      },
      shipping_address: {
        type: DataTypes.JSONB,
        allowNull: true
      },
      priority: {
        type: DataTypes.TEXT,
        defaultValue: 'normal'
      },
      customer_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'customers',
          key: 'customer_id'
        }
      },
      assigned_employee_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'employees',
          key: 'employee_id'
        }
      },
      latitude: {
        type: DataTypes.FLOAT,
        allowNull: true
      },
      longitude: {
        type: DataTypes.FLOAT,
        allowNull: true
      }
    }, {
      sequelize,
      tableName: 'orders',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      modelName: 'Order',
      hooks: {
        afterCreate: async (order, options) => {
          try {
            const riskIntelligenceService = require('../services/riskIntelligenceService');
            const syncService = require('../services/syncService');
            
            setImmediate(() => {
                riskIntelligenceService.calculateAndPersist(order.id);
                syncService.notifyDataChange('ORDER_CREATED', { orderId: order.id });
            });
          } catch (e) {
            console.error('[Order Hook] afterCreate Trigger failed:', e.message);
          }
        },
        afterUpdate: async (order, options) => {
          try {
            const riskIntelligenceService = require('../services/riskIntelligenceService');
            const syncService = require('../services/syncService');

            if (order.changed('status') || order.changed('total_amount') || order.changed('assigned_employee_id')) {
              setImmediate(() => {
                  riskIntelligenceService.calculateAndPersist(order.id);
                  syncService.notifyDataChange('ORDER_UPDATED', { orderId: order.id, status: order.status });
              });
            }
          } catch (e) {
            console.error('[Order Hook] afterUpdate Trigger failed:', e.message);
          }
        },
        afterDestroy: async (order, options) => {
            try {
                const syncService = require('../services/syncService');
                setImmediate(() => syncService.notifyDataChange('ORDER_DELETED', { orderId: order.id }));
            } catch (e) {
                console.error('[Order Hook] afterDestroy Trigger failed:', e.message);
            }
        }
      }
    });
  }

  static associate(models) {
    Order.hasMany(models.OrderItem, { foreignKey: 'order_id', as: 'items', onDelete: 'CASCADE' });
    Order.hasMany(models.OrderPipeline, { foreignKey: 'order_id', as: 'pipeline_history', onDelete: 'CASCADE' });
    Order.belongsTo(models.Customer, { foreignKey: 'customer_id', as: 'customer' });
    Order.belongsTo(models.Employee, { foreignKey: 'assigned_employee_id', targetKey: 'employee_id', as: 'assigned_employee' });
  }
}

module.exports = Order;
