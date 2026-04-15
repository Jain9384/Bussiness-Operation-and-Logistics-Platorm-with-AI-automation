const { Model, DataTypes } = require('sequelize');

class Alert extends Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      module: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      severity: {
        type: DataTypes.TEXT,
        defaultValue: 'Medium'
      }
    }, {
      sequelize,
      modelName: 'Alert',
      tableName: 'real_time_alerts',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false
    });
  }

  static associate(models) {
    // Associations move to generic risks if needed
  }
}

module.exports = Alert;
