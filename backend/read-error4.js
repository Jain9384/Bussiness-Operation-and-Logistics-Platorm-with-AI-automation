const fs = require('fs');
const txt = fs.readFileSync('debug-output3.txt', 'utf16le');
console.log(txt.substring(txt.indexOf('TypeError') - 200, txt.indexOf('TypeError') + 500));
