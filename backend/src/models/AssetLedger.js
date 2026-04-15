const { Model, DataTypes } = require('sequelize');

class AssetLedger extends Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      asset_name: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      location: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      unit: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'Units'
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00
      },
      threshold: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'Nominal'
      },
      stock: {
        type: DataTypes.VIRTUAL,
        get() {
          return this.quantity;
        }
      },
      final_price: {
        type: DataTypes.VIRTUAL,
        get() {
          return parseFloat((this.price * 1.18).toFixed(2));
        }
      }
    }, {
      sequelize,
      modelName: 'AssetLedger',
      tableName: 'asset_ledger',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      hooks: {
        beforeSave: (asset) => {
          if (asset.quantity <= asset.threshold) {
             asset.status = asset.quantity <= 0 ? 'Depleted' : 'Critical';
          } else {
             asset.status = 'Nominal';
          }
        }
      }
    });
  }
}

module.exports = AssetLedger;
