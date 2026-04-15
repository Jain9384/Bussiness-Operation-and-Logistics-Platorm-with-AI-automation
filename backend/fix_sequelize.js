const fs = require('fs');
const path = require('path');

function walk(dir, cb) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      if (f !== 'node_modules') walk(p, cb);
    } else if (p.endsWith('.js')) {
      cb(p);
    }
  });
}

let count = 0;
walk('./src', p => {
  let c = fs.readFileSync(p, 'utf8');
  // Match: [Op.lte]: sequelize.col('some_field') or [Op.lt]: Sequelize.col('other_field')
  let r = c.replace(/\[Op\.(lte?)\]:\s*(?:sequelize|Sequelize)\.col\('([^']+)'\)/g, (match, op, col) => {
    count++;
    return `[Op.${op}]: require('sequelize').literal('"${col}"')`;
  });
  if (c !== r) {
    fs.writeFileSync(p, r);
    console.log('Fixed:', p);
  }
});
console.log('Total fixed:', count);
