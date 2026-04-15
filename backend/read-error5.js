const fs = require('fs');
const txt = fs.readFileSync('debug-output3.txt', 'utf16le');
if (txt.includes('TypeError')) {
    const errorSection = txt.substring(txt.indexOf('TypeError') - 20, txt.indexOf('TypeError') + 600);
    console.log(errorSection);
} else {
    console.log('No TypeError found in the file.');
}
