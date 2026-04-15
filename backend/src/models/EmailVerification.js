const { Model, DataTypes } = require('sequelize');

class EmailVerification extends Model {
    static init(sequelize) {
        return super.init({
            verification_id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            order_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'orders',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            token_hash: {
                type: DataTypes.STRING(255),
                allowNull: false,
                comment: 'SHA-256 hash of the verification token'
            },
            expires_at: {
                type: DataTypes.DATE,
                allowNull: false
            },
            verified_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            attempts: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            }
        }, {
            sequelize,
            tableName: 'email_verifications',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            modelName: 'EmailVerification',
            indexes: [
                {
                    fields: ['token_hash'],
                    name: 'idx_verification_token'
                },
                {
                    fields: ['order_id'],
                    name: 'idx_verification_order'
                }
            ]
        });
    }

    static associate(models) {
        EmailVerification.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
    }
}

module.exports = EmailVerification;
