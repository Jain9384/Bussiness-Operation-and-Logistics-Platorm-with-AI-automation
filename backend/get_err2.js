const fs = require('fs');
const log = fs.readFileSync('seed_log.txt', 'utf8');
const errIndex = log.indexOf('STDERR:');
console.log(log.substring(errIndex, errIndex + 2000));
