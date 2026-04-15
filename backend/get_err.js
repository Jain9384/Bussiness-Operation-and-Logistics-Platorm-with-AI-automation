const fs = require('fs');
const log = fs.readFileSync('seed_log.txt', 'utf8');
const failedIndex = log.indexOf('FAILED!');
console.log(log.substring(failedIndex, failedIndex + 2000));
