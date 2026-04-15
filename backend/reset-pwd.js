const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const run = async () => {
    const client = new Client({
        user: 'postgres',
        host: 'localhost',
        database: 'logistics_platform',
        password: 'postgres',
        port: 5432
    });
    try {
        await client.connect();
        const hash = bcrypt.hashSync('password123', 10);
        const users = [
            'admin@logistics.com',
            'manager@logistics.com',
            'operator1@logistics.com',
            'operator2@logistics.com',
            'viewer@logistics.com'
        ];

        for (const email of users) {
            await client.query('UPDATE users SET password_hash = $1 WHERE email = $2', [hash, email]);
            console.log(`Password reset successfully for ${email}`);
        }
    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}
run();
