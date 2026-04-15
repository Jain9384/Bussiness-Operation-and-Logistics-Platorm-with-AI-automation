const fs = require('fs');
const path = 'C:\\Users\\Lenovo\\Desktop\\securin-LABS\\logistics-platform\\frontend\\src\\index.css';
const content = fs.readFileSync(path, 'utf8');

// Find the last index of '}' that seems to be a closing brace of a rule
// We'll look for the last one that isn't trailed by garbage.
// Actually, looking at the previous outputs, the file started getting messy after line 420.
// Let's try to find the last valid block ending.

const lastValidIndex = content.lastIndexOf('}');
if (lastValidIndex !== -1) {
    const fixedContent = content.substring(0, lastValidIndex + 1);
    fs.writeFileSync(path, fixedContent);
    console.log('Fixed index.css up to index:', lastValidIndex);
} else {
    console.log('No closing brace found!');
}
