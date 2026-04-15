const { execSync } = require('child_process');
const fs = require('fs');
try {
  const result = execSync('node scripts/populate_test_data.js', { encoding: 'utf8' });
  console.log('Success!', result);
} catch (e) {
  fs.writeFileSync('err.txt', 'ERR MSG: ' + e.message + '\nSTDOUT: ' + e.stdout + '\nSTDERR: ' + e.stderr, 'utf8');
}
