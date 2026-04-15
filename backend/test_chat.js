const { sequelize } = require('./src/config/database');
const ChatHistory = require('./src/models/ChatHistory');

async function test() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');
        
        // Let's see what happens if we query with integer
        const messages = await ChatHistory.findAll({
            where: { user_id: 1 }
        });
        console.log('Messages:', messages.length);
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        process.exit();
    }
}
test();
