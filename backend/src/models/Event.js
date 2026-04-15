const { Model, DataTypes } = require('sequelize');
const { BadRequestError } = require('../utils/errors');
const logger = require('../utils/logger');

class Event extends Model {
  static init(sequelize, DataTypes) {
    return super.init({
      event_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      event_type: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      location: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      location_lat: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
      },
      location_lng: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
      },
      start_time: {
        type: DataTypes.DATE,
        allowNull: false
      },
      end_time: {
        type: DataTypes.DATE,
        allowNull: true
      },
      status: {
        type: DataTypes.STRING(30),
        defaultValue: 'scheduled'
      },
      priority: {
        type: DataTypes.STRING(30),
        defaultValue: 'normal'
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'orders',
          key: 'id'
        }
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'user_id'
        }
      },
      ai_risk_score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },
      ai_recommendations: {
        type: DataTypes.TEXT,
        allowNull: true
      }
    }, {
      sequelize,
      modelName: 'Event',
      tableName: 'events',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    });
  }

  static associate(models) {
    Event.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    Event.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    Event.hasMany(models.SilentRisk, { foreignKey: 'event_id', as: 'risks' });
    Event.hasMany(models.Alert, { foreignKey: 'event_id', as: 'alerts' });
    Event.belongsToMany(models.Employee, {
      through: models.EventAssignment,
      foreignKey: 'event_id',
      otherKey: 'employee_id',
      as: 'assigned_employees'
    });
  }
}

module.exports = Event;
