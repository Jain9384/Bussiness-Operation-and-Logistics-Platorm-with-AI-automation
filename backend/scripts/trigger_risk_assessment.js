const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { sequelize } = require('../src/config/database');
const ProductRiskService = require('../src/services/productRiskService');
const logger = require('../src/utils/logger');

async function triggerAssessment() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Database connected.');

        console.log('Starting bulk risk assessment...');
        const results = await ProductRiskService.assessAllProducts();

        console.log('------------------------------------------------');
        console.log('✅ Assessment Complete');
        console.log(`Processed: ${results.total} products`);
        console.log(`Success: ${results.successful}`);
        console.log(`Failed: ${results.failed}`);
        console.log('------------------------------------------------');
        console.log('Check the "Product Risk Analysis" dashboard in the frontend to see the results.');

    } catch (error) {
        console.error('Error running assessment:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
}

triggerAssessment();
