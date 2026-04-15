const { User } = require('./src/models');

async function check() {
    try {
        const user = await User.findOne({ where: { email: 'admin@example.com' } });
        if (user) {
            console.log('User found:', user.email);
            console.log('ID:', user.id);
            console.log('Role:', user.role);
            console.log('PW Hash exists:', !!user.password_hash);
        } else {
            console.log('User NOT found: admin@example.com');
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

check();
