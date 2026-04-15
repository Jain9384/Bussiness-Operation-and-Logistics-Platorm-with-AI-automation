const fs = require('fs');
const path = require('path');

const logPath = 'c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\backend\\logs\\error.log';

try {
    const data = fs.readFileSync(logPath, 'utf8');
    const lines = data.split('\n').filter(l => l.trim().length > 0);

    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].includes('Error updating inventory item')) {
            try {
                const entry = JSON.parse(lines[i]);
                fs.writeFileSync('c:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\exact-error.json', JSON.stringify(entry, null, 2));
                console.log('Exact error details written to exact-error.json');
                process.exit(0);
            } catch (e) {
                // Not JSON
            }
        }
    }
    console.log('No such JSON error found.');
    process.exit(1);
} catch (error) {
    console.error('Error:', error);
    process.exit(1);
}
