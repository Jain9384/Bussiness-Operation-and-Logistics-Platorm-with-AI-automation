require('dotenv').config();
const { sequelize } = require('../src/config/database');
const User = require('../src/models/User');

const users = [
    {
        full_name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
    },
    {
        full_name: 'Manager User',
        email: 'manager@example.com',
        password: 'password123',
        role: 'manager'
    },
    {
        full_name: 'Driver User',
        email: 'driver@example.com',
        password: 'password123',
        role: 'driver'
    },
    {
        full_name: 'Standard User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
    }
];

async function seed() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Seeding users...');
        for (const user of users) {
            const existing = await User.findOne({ where: { email: user.email } });
            if (existing) {
                console.log(`User ${user.email} already exists.`);
            } else {
                await User.create(user);
                console.log(`Created user: ${user.email}`);
            }
        }

        console.log('Seeding complete.');
    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await sequelize.close();
    }
}

seed();
