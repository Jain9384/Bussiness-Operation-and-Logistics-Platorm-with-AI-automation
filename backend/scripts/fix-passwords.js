require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function fixPasswords() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database.');

        const usersToFix = [
            { email: 'admin@example.com', password: 'password123' },
            { email: 'manager@example.com', password: 'password123' },
            { email: 'operator@example.com', password: 'password123' },
            { email: 'driver@example.com', password: 'password123' },
            { email: 'user@example.com', password: 'password123' }
        ];

        for (const u of usersToFix) {
            const user = await User.findOne({ where: { email: u.email } });
            if (user) {
                const salt = await bcrypt.genSalt(10);
                const hash = await bcrypt.hash(u.password, salt);

                user.password_hash = hash;
                await user.save();
                console.log(`Updated password for ${u.email}`);
            } else {
                console.log(`User ${u.email} not found - creating...`);
                // Create if missing (fallback)
                const salt = await bcrypt.genSalt(10);
                const hash = await bcrypt.hash(u.password, salt);

                // Guess role from email
                let role = 'viewer';
                if (u.email.includes('admin')) role = 'admin';
                if (u.email.includes('manager')) role = 'manager';
                if (u.email.includes('operator')) role = 'operator';

                await User.create({
                    email: u.email,
                    full_name: u.email.split('@')[0],
                    password_hash: hash,
                    role: role,
                    is_active: true
                });
                console.log(`Created user ${u.email}`);
            }
        }

    } catch (error) {
        console.error('Error fixing passwords:', error);
    } finally {
        await sequelize.close();
    }
}

fixPasswords();
