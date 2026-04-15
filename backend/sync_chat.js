require('dotenv').config();
const { sequelize } = require('./src/config/database');
const ChatHistory = require('./src/models/ChatHistory');

async function syncChatDB() {
    try {
        await sequelize.authenticate();
        console.log('DB Connected.');

        // Force recreation of chat_history table exclusively
        await ChatHistory.sync({ force: true });
        console.log('Successfully recreated chat_history table with the new schema!');
        
    } catch (err) {
        console.error('Failed to sync chat_history:', err.message);
    } finally {
        process.exit();
    }
}
syncChatDB();
