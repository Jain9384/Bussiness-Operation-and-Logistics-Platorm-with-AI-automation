require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User } = require('../src/models');

async function listUsers() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database.');

        const users = await User.findAll({
            attributes: ['user_id', 'email', 'role', 'is_active', 'full_name']
        });

        console.log('--- REGISTERED USERS ---');
        if (users.length === 0) {
            console.log('No users found in database.');
        } else {
            console.table(users.map(u => u.toJSON()));
        }
        console.log('------------------------');

    } catch (error) {
        console.error('Error listing users:', error);
    } finally {
        await sequelize.close();
    }
}

listUsers();
