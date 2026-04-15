const fs = require('fs');
const txt = fs.readFileSync('debug-restock7.out', 'utf16le');
if (txt.includes('Error')) {
    const errorIndex = txt.indexOf('Error');
    const start = Math.max(0, errorIndex - 200);
    const end = Math.min(txt.length, errorIndex + 1000);
    console.log(txt.substring(start, end));
} else {
    console.log('No Error found:', txt.substring(txt.length - 500));
}
