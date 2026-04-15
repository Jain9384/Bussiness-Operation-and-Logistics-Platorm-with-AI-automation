const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

class AlertAction extends Model {
    static init(sequelize, DataTypes) {
        return super.init({
            action_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            alert_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'alerts',
                    key: 'alert_id'
                }
            },
            action_type: {
                type: DataTypes.STRING(50),
                allowNull: false
            },
            action_description: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            performed_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'user_id'
                }
            },
            performed_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            }
        }, {
            sequelize,
            modelName: 'AlertAction',
            tableName: 'alert_actions',
            timestamps: false, // Schema has performed_at but no updated_at
        });
    }

    static associate(models) {
        AlertAction.belongsTo(models.Alert, { foreignKey: 'alert_id', as: 'alert' });
        AlertAction.belongsTo(models.User, { foreignKey: 'performed_by', as: 'actor' });
    }
}

module.exports = AlertAction;
