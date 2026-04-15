/**
 * Create or update test user for API testing
 */

const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function createTestUser() {
    try {
        const email = 'test@revenue.com';
        const password = 'test123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const [user, created] = await User.upsert({
            email: email,
            full_name: 'Revenue Test User',
            password_hash: hashedPassword,
            role: 'admin',
            is_active: true
        }, {
            conflictFields: ['email']
        });

        console.log(`\n${created ? '✅ Created' : '✅ Updated'} test user:`);
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        console.log(`   Role: admin`);
        console.log('\n💡 Use these credentials for API testing\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

createTestUser();
