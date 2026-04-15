const fs = require('fs');
const txt = fs.readFileSync('debug-audit3.out', 'utf16le');
if (txt.includes('Error')) {
    const errorIndex = txt.indexOf('Error');
    const lines = txt.split('\n');
    let startPrint = false;
    for (const line of lines) {
        if (line.includes('SequelizeData')) startPrint = true;
        if (startPrint) {
            console.log(line);
            if (line.includes('}')) break;
        }
    }
} else {
    console.log('No Error found in the file.');
}
