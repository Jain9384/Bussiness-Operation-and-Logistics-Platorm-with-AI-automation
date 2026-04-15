require('dotenv').config();
const { sequelize } = require('../config/database');
const UserSession = require('../models/UserSession');

async function createTable() {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        console.log('Syncing UserSession table...');
        // Initialize if needed (though it should be initialized in the model file if we require it correctly)
        // In strict mode, we might need to init. 
        // The model file exports the class, but doesn't call init(sequelize) inside itself? 
        // Wait, the new model file in step 580 has a static init method.

        UserSession.init(sequelize);

        await UserSession.sync({ force: true });
        console.log('UserSession table created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Unable to create table:', error);
        process.exit(1);
    }
}

createTable();
