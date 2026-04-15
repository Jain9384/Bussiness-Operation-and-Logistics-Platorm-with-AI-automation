const pool = require('./backend/src/config/dbPool');

async function test() {
    try {
        const result = await pool.query(`SELECT email, role, full_name FROM users`);
        console.log('USERS:', JSON.stringify(result.rows, null, 2));
    } catch (e) {
        console.error('ERROR:', e);
    } finally {
        await pool.end();
    }
}

test();
