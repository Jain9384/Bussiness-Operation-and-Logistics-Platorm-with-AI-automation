const fs = require('fs');
const path = require('path');

const logPath = 'c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\backend\\logs\\error.log';

try {
    const data = fs.readFileSync(logPath, 'utf8');
    const lines = data.split('\n').filter(l => l.trim().length > 0);

    console.log(`Searching through ${lines.length} log entries...`);

    // Find the last 3 occurrences of 42703
    let found = [];
    for (let i = lines.length - 1; i >= 0 && found.length < 3; i--) {
        if (lines[i].includes('42703')) {
            try {
                const entry = JSON.parse(lines[i]);
                found.push(entry);
            } catch (e) {
                found.push({ raw: lines[i] });
            }
        }
    }

    if (found.length === 0) {
        console.log('No 42703 errors found.');
    } else {
        found.forEach((entry, i) => {
            console.log(`--- MATCH ${i} ---`);
            console.log(JSON.stringify(entry, null, 2));
            console.log('------------------');
        });
    }
    process.exit(0);
} catch (error) {
    console.error('Error reading log:', error);
    process.exit(1);
}
