const { Sequelize } = require('sequelize');
const database = require('./src/config/database');
const ChatHistory = require('./src/models/ChatHistory');
const User = require('./src/models/User');

async function test() {
    try {
        await database.initialize({ alter: false });
        console.log("DB Init Success");

        const sessions = await ChatHistory.findAll({
            limit: 1,
            raw: true
        });
        console.log("Sessions:", sessions);
        process.exit(0);
    } catch (err) {
        console.error("ERROR:", err);
        process.exit(1);
    }
}

test();
