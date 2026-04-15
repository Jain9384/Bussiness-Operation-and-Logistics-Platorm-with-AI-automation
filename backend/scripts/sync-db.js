const { sequelize } = require('../src/config/database');
const path = require('path');
const fs = require('fs');

async function syncDatabase() {
    try {
        console.log('Starting database synchronization...');

        // We import all models to ensure they are registered with Sequelize
        const modelsDir = path.join(__dirname, '..', 'src', 'models');
        const modelFiles = fs.readdirSync(modelsDir).filter(file => file.endsWith('.js') && file !== 'index.js');

        console.log(`Found ${modelFiles.length} model files.`);

        // The models/index.js usually handles initialization, but let's make sure
        const models = require('../src/models');

        console.log('Synchronizing tables (alter: true)...');
        await sequelize.sync({ alter: true });

        console.log('Database synchronization completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error during database synchronization:');
        console.error(JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        process.exit(1);
    }
}

syncDatabase();
