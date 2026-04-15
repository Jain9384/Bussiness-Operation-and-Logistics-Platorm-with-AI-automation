const fs = require('fs');
const content = fs.readFileSync('test-execute-order.out', 'utf16le');
console.log(content.slice(Math.max(0, content.length - 2000)));
