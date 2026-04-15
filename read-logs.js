const fs = require('fs');
const path = require('path');

const logPath = 'c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\backend\\logs\\error.log';

try {
    const data = fs.readFileSync(logPath, 'utf8');
    const lines = data.split('\n').filter(l => l.trim().length > 0);
    const lastLines = lines.slice(-10);
    console.log(`Analyzing last ${lastLines.length} log entries...`);
    lastLines.forEach((line, i) => {
        try {
            const entry = JSON.parse(line);
            console.log(`--- ENTRY ${i} ---`);
            console.log('TIMESTAMP:', entry.timestamp);
            console.log('MESSAGE:', entry.message);
            if (entry.sql) console.log('SQL:', entry.sql);
            if (entry.stack) console.log('STACK:', entry.stack.split('\n')[0]); // Only first line of stack
            console.log('------------------');
        } catch (e) {
            // Not JSON
        }
    });
} catch (error) {
    console.error('Error reading log:', error);
}
