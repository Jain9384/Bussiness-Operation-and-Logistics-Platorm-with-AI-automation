require('dotenv').config();
const database = require('./config/database');

console.log('Test: Initializing database...');
database.initialize({ alter: false })
  .then(() => {
    console.log('Test: Database initialized successfully.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Test: Database initialization failed:', err);
    process.exit(1);
  });
