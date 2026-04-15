const fs = require('fs');
const path = require('path');

function printLastLines(logFile) {
    const logPath = path.join('c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\backend\\logs', logFile);
    if (!fs.existsSync(logPath)) {
        console.log(`Log file ${logFile} not found.`);
        return;
    }
    const data = fs.readFileSync(logPath, 'utf8');
    const lines = data.split('\n').filter(l => l.trim().length > 0);
    const last5 = lines.slice(-5);
    console.log(`--- LAST 5 LINES OF ${logFile} ---`);
    last5.forEach(line => console.log(line));
}

printLastLines('error.log');
printLastLines('combined.log');
