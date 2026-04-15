/**
 * Quick script to check database users
 */

const { User } = require('../src/models');

async function checkUsers() {
    try {
        const users = await User.findAll({
            attributes: ['user_id', 'email', 'full_name', 'role', 'is_active'],
            limit: 10
        });

        console.log('\n=== Users in Database ===\n');
        if (users.length === 0) {
            console.log('❌ No users found in database!');
            console.log('\n💡 You may need to create a test user first.');
        } else {
            users.forEach(user => {
                console.log(`${user.user_id}. ${user.email}`);
                console.log(`   Name: ${user.full_name}`);
                console.log(`   Role: ${user.role}`);
                console.log(`   Active: ${user.is_active}`);
                console.log('');
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkUsers();
