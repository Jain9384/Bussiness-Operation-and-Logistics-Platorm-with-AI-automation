const { Model, DataTypes } = require('sequelize');

class EmbeddingSyncQueue extends Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      table_name: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      record_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      operation: {
        type: DataTypes.ENUM('INSERT', 'UPDATE', 'DELETE'),
        defaultValue: 'UPDATE'
      },
      status: {
        type: DataTypes.ENUM('pending', 'processed', 'failed'),
        defaultValue: 'pending'
      },
      retry_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      error_message: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      processed_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    }, {
      sequelize,
      tableName: 'embedding_sync_queue',
      modelName: 'EmbeddingSyncQueue',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    });
  }
}

module.exports = EmbeddingSyncQueue;
