const { Model, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

class User extends Model {
    static init(sequelize) {
        return super.init({
            user_id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            email: {
                type: DataTypes.TEXT,
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                },
            },
            password_hash: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            password: {
                type: DataTypes.VIRTUAL,
                set(value) {
                    this.setDataValue('password_hash', bcrypt.hashSync(value, 10));
                }
            },
            full_name: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            role: {
                type: DataTypes.TEXT,
                defaultValue: 'User',
            },
            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            last_login: {
                type: DataTypes.DATE,
                allowNull: true
            }
        }, {
            sequelize,
            modelName: 'User',
            tableName: 'users',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        });
    }

    static associate(models) {
        User.hasOne(models.Employee, { foreignKey: 'user_id', as: 'employee_profile' });
        User.hasMany(models.UserLoginLog, { foreignKey: 'user_id', as: 'login_logs' });
        User.hasMany(models.UserSession, { foreignKey: 'user_id', as: 'sessions' });
    }

    isValidPassword(password) {
        return bcrypt.compareSync(password, this.password_hash);
    }
}

module.exports = User;
