require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function reseedPasswords() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database.');

        const usersToUpdate = [
            { email: 'admin@logistics.com', password: 'admin123' },
            { email: 'manager@logistics.com', password: 'manager123' },
            { email: 'operator1@logistics.com', password: 'operator123' },
            { email: 'operator2@logistics.com', password: 'operator123' },
            { email: 'viewer@logistics.com', password: 'viewer123' }
        ];

        for (const u of usersToUpdate) {
            const user = await User.findOne({ where: { email: u.email } });
            if (user) {
                // Use the virtual field or manual hash
                const salt = await bcrypt.genSalt(10);
                const hash = await bcrypt.hash(u.password, salt);
                
                await User.update(
                    { password_hash: hash },
                    { where: { user_id: user.user_id } }
                );
                
                console.log(`✅ Updated password for ${u.email} to ${u.password}`);
            } else {
                console.log(`❌ User ${u.email} not found!`);
            }
        }

        console.log('\nAll passwords updated successfully.');

    } catch (error) {
        console.error('Error updating passwords:', error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

reseedPasswords();
