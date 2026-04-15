const { execSync } = require('child_process');
const fs = require('fs');

try {
  execSync('node src/index.js', { stdio: 'pipe' });
  console.log('Success');
} catch (e) {
  let log = 'MESSAGE:\n' + e.message + '\n\n';
  if (e.stdout) log += 'STDOUT:\n' + e.stdout.toString() + '\n\n';
  if (e.stderr) log += 'STDERR:\n' + e.stderr.toString() + '\n\n';
  fs.writeFileSync('full_error.txt', log, 'utf8');
  console.log('Wrote full_error.txt');
}
