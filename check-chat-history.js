require('dotenv').config({ path: './backend/.env' });
const pool = require('./backend/src/config/dbPool');

async function checkChatHistory() {
    try {
        const data = await pool.query('SELECT id, query, intent, response FROM chat_history ORDER BY id DESC LIMIT 10');
        console.table(data.rows.map(r => ({
            id: r.id,
            query: r.query,
            intent: r.intent,
            response_start: r.response ? r.response.substring(0, 50) + '...' : 'NULL'
        })));
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

checkChatHistory();
