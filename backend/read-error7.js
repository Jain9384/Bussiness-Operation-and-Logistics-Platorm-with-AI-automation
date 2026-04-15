const fs = require('fs');
const txt = fs.readFileSync('debug-audit3.out', 'utf16le');
if (txt.includes('Error')) {
    const start = Math.max(0, txt.indexOf('Error') - 200);
    const end = Math.min(txt.length, txt.indexOf('Error') + 800);
    const errorSection = txt.substring(start, end);
    console.log(errorSection);
} else {
    console.log('No Error found in the file.');
}
