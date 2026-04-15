const fs = require('fs');
const txt = fs.readFileSync('debug-audit6.out', 'utf16le');
if (txt.includes('SequelizeDatabaseError')) {
    const errorIndex = txt.indexOf('SequelizeDatabaseError');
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
    console.log('No SequelizeDatabaseError found in the file.');
}
