process.on('uncaughtException', (err) => {
  console.log('--- ERROR CAUGHT BY WRAPPER ---');
  console.log(err.stack);
  console.log('-------------------------------');
  process.exit(1);
});

require('./src/index.js');
