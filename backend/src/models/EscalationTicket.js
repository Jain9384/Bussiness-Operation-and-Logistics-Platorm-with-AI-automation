const { DataTypes } = require('sequelize');

module.exports = {
  init: (sequelize) => {
    return sequelize.define('EscalationTicket', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      issue: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      priority: {
        type: DataTypes.STRING(20),
        defaultValue: 'MEDIUM'
      },
      status: {
        type: DataTypes.STRING(20),
        defaultValue: 'OPEN'
      }
    }, {
      tableName: 'escalation_tickets',
      timestamps: true,
      updatedAt: false,
      createdAt: 'created_at',
      underscored: true
    });
  }
};
