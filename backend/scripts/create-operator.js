require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function createOperator() {
    try {
        await sequelize.authenticate();

        const email = 'operator@example.com';
        const password = 'password123';
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const [user, created] = await User.findOrCreate({
            where: { email },
            defaults: {
                full_name: 'System Operator',
                password_hash,
                role: 'operator',
                is_active: true
            }
        });

        if (created) {
            console.log('Operator created successfully.');
        } else {
            console.log('Operator already exists. Updating role to operator...');
            user.role = 'operator';
            user.password_hash = password_hash; // Reset password to be sure
            await user.save();
        }

    } catch (error) {
        console.error('Error creating operator:', error);
    } finally {
        await sequelize.close();
    }
}

createOperator();
