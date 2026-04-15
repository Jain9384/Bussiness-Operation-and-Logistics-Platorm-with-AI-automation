const fs = require('fs');
const log = fs.readFileSync('seed_log.txt', 'utf8');
const errIndex = log.indexOf('STDERR:');
fs.writeFileSync('just_err.txt', log.substring(errIndex), 'utf8');
