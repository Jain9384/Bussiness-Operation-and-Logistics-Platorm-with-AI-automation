const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'models');

const files = fs.readdirSync(dir);
for (const file of files) {
    if (!file.endsWith('.js') || file === 'Order.js') continue;
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    let original = content;
    
    content = content.replace(/(order_id:\s*\{[\s\n]*type:\s*)DataTypes\.INTEGER/g, '$1DataTypes.UUID');
    content = content.replace(/key:\s*'order_id'/g, "key: 'id'");
    
    if (original !== content) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
}
