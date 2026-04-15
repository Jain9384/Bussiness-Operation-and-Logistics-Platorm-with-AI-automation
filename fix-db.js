const { execSync } = require('child_process');
const fs = require('fs');

try {
    console.log('Applying consolidated schema...');
    execSync('node apply-consolidated-schema.js', { stdio: 'inherit' });
    
    console.log('Seeding robust history...');
    execSync('node seed_robust.js', { stdio: 'inherit' });
} catch (e) {
    console.error('Error during schema/seed processing:', e.message);
}

// Now insert our admin
const { sequelize } = require('./backend/src/config/database');
const User = require('./backend/src/models/User');

async function createAdmin() {
    try {
        await sequelize.authenticate();
        const user = await User.create({
            email: 'admin@logistics.com',
            full_name: 'Admin User',
            password: 'password123',
            role: 'admin',
            is_active: true
        });
        console.log('Successfully created admin@logistics.com with password123');
    } catch (e) {
        console.error('Error creating admin:', e);
    } finally {
        await sequelize.close();
    }
}

createAdmin();
