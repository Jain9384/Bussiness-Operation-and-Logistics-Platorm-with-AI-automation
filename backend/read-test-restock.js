const fs = require('fs');
const txt = fs.readFileSync('test-restock.out', 'utf16le');
console.log(txt.trim());
