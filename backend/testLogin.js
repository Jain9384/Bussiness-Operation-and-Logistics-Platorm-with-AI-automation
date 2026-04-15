const { User } = require('./src/models');
const bcrypt = require('bcryptjs');

async function testCompare() {
    try {
        const user = await User.findOne({ where: { email: 'admin@example.com' } });
        if (user) {
            console.log('Testing comparison for admin@example.com');
            const match = await bcrypt.compare('admin123', user.password_hash);
            console.log('Match result für "admin123":', match);
            
            const match2 = await bcrypt.compare('admin', user.password_hash);
            console.log('Match result für "admin":', match2);
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

testCompare();
