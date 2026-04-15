const { execSync } = require('child_process');
const fs = require('fs');

const scripts = [
  'scripts/seed-rich-data.js',
  'scripts/createInventoryTables.js',
  'scripts/setupLogisticsData.js',
  'scripts/importAdditionalData.js',
  'scripts/add_revenue_columns.js',
  'scripts/populate_test_data.js'
];

let fullLog = '';

for (const script of scripts) {
  try {
    fullLog += `\n========== Running ${script} ==========\n`;
    const out = execSync(`node ${script}`, { stdio: 'pipe', encoding: 'utf8' });
    fullLog += out;
    fullLog += `\n✅ ${script} COMPLETED SUCCESSFULLY\n`;
  } catch (e) {
    fullLog += `\n❌ ${script} FAILED!\n`;
    fullLog += 'STDOUT: ' + (e.stdout || '') + '\n';
    fullLog += 'STDERR: ' + (e.stderr || '') + '\n';
    fs.writeFileSync('seed_log.txt', fullLog, 'utf8');
    console.log(`Failed at ${script}. Wrote log to seed_log.txt`);
    process.exit(1);
  }
}

fs.writeFileSync('seed_log.txt', fullLog, 'utf8');
console.log('ALL SCRIPTS COMPLETED SUCCESSFULLY!');
