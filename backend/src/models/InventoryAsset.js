const { Model, DataTypes } = require('sequelize');

class InventoryAsset extends Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      asset_name: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      category: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      depot: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      unit_price: {
        type: DataTypes.NUMERIC,
        allowNull: true
      },
      current_stock: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
      },
      critical_threshold: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 10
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
      status: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: 'Active'
      },
      unit: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: 'Units'
      }
    }, {
      sequelize,
      modelName: 'InventoryAsset',
      tableName: 'inventory_assets',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      hooks: {
           afterCreate: async (asset, options) => {
               try {
                   const dashboardRecalculationService = require('../services/dashboardRecalculationService');
                   const syncService = require('../services/syncService');
                   setImmediate(() => {
                       dashboardRecalculationService.triggerRecalculation('stock');
                       syncService.notifyDataChange('INVENTORY_CREATED', { assetId: asset.id });
                   });
               } catch (e) {
                   console.error('[Inventory Hook] afterCreate Trigger failed:', e.message);
               }
           },
           afterUpdate: async (asset, options) => {
               try {
                   const dashboardRecalculationService = require('../services/dashboardRecalculationService');
                   const syncService = require('../services/syncService');
                   if (asset.changed('current_stock') || asset.changed('critical_threshold') || asset.changed('unit_price') || asset.changed('asset_name')) {
                       setImmediate(() => {
                           dashboardRecalculationService.triggerRecalculation('stock');
                           syncService.notifyDataChange('INVENTORY_UPDATED', { assetId: asset.id });
                       });
                   }
               } catch (e) {
                   console.error('[Inventory Hook] afterUpdate Trigger failed:', e.message);
               }
           },
           afterDestroy: async (asset, options) => {
               try {
                   const dashboardRecalculationService = require('../services/dashboardRecalculationService');
                   const syncService = require('../services/syncService');
                   setImmediate(() => {
                       dashboardRecalculationService.triggerRecalculation('stock');
                       syncService.notifyDataChange('INVENTORY_DELETED', { assetId: asset.id });
                   });
               } catch (e) {
                   console.error('[Inventory Hook] afterDestroy Trigger failed:', e.message);
               }
           }
      }
    });
  }
}

module.exports = InventoryAsset;
