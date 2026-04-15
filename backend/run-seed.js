const cp = require('child_process');
try {
  const result = cp.execSync('node scripts/seed-rich-data.js', { encoding: 'utf8', stdio: 'pipe' });
  console.log(result);
} catch (e) {
  console.log('ERROR STDOUT:\n', e.stdout);
  console.log('ERROR STDERR:\n', e.stderr);
}
