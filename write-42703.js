const fs = require('fs');
const path = require('path');

const logPath = 'c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\backend\\logs\\error.log';

try {
    const data = fs.readFileSync(logPath, 'utf8');
    const lines = data.split('\n').filter(l => l.trim().length > 0);

    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].includes('42703')) {
            try {
                const entry = JSON.parse(lines[i]);
                const output = `MESSAGE: ${entry.message}\nSQL: ${entry.sql}\nSTACK: ${entry.stack}`;
                fs.writeFileSync('c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\error-detail.txt', output);
                console.log('Error details written to error-detail.txt');
                process.exit(0);
            } catch (e) {
                // Not JSON
            }
        }
    }
    console.log('No 42703 JSON error found.');
    process.exit(1);
} catch (error) {
    console.error('Error:', error);
    process.exit(1);
}
