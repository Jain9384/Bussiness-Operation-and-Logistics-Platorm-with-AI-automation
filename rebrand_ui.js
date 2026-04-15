const fs = require('fs');
const path = require('path');

const rootDir = 'e:/logistics-platform/frontend/src';

const replacements = [
    { from: /#C9A227/gi, to: '#3B82F6' },
    { from: /#C6A75E/gi, to: '#3B82F6' },
    { from: /#F59E0B/gi, to: '#3B82F6' },
    { from: /#DEA205/gi, to: '#3B82F6' },
    { from: /THANGAM LOGISTICS/gi, to: 'THANGAM AGENCY' },
    { from: /Thangam Logistics/gi, to: 'Thangam Agency' },
    { from: /AUTONOMOUS HUB ENGINE/gi, to: 'CONSTRUCTION MATERIALS' },
    { from: /Autonomous Hub Engine/gi, to: 'Construction Materials' },
    { from: /ENTERPRISE LOGISTICS INTELLIGENCE/gi, to: 'CONSTRUCTION EXCELLENCE INTELLIGENCE' },
    { from: /INITIALIZING NEURAL LINK\.\.\./gi, to: 'LOADING RESOURCES...' }
];

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            processDirectory(fullPath);
        } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css') || file.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let matched = false;
            
            for (const r of replacements) {
                if (r.from.test(content)) {
                    content = content.replace(r.from, r.to);
                    matched = true;
                }
            }
            
            if (matched) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    }
}

console.log('--- Starting Global Rebranding ---');
processDirectory(rootDir);
// Also process public folder
processDirectory('e:/logistics-platform/frontend/public');
console.log('--- Rebranding Complete ---');
