const fs = require('fs');
const path = require('path');

const rootDir = 'e:/logistics-platform/frontend/src';

const replacements = [
    // Hex Colors
    { from: /#D4AF37/gi, to: '#3B82F6' }, // Major Gold
    { from: /#C9A227/gi, to: '#3B82F6' },
    { from: /#C6A75E/gi, to: '#3B82F6' },
    { from: /#EAB308/gi, to: '#3B82F6' },
    { from: /#E6C55A/gi, to: '#3B82F6' },
    { from: /#E7C85A/gi, to: '#3B82F6' }, // New Gold
    { from: /#F59E0B/gi, to: '#3B82F6' },
    { from: /#DEA205/gi, to: '#3B82F6' },
    { from: /#FAD85D/gi, to: '#3B82F6' }, // Naples Yellow
    { from: /#F97316/gi, to: '#3B82F6' }, // Orange 500
    { from: /#B8962E/gi, to: '#1E40AF' },
    { from: /rgba\(201,162,39,/gi, to: 'rgba(59,130,246,' },
    { from: /rgba\(198,167,94,/gi, to: 'rgba(59,130,246,' },
    { from: /rgba\(212,175,55,/gi, to: 'rgba(59,130,246,' },
    { from: /rgba\(250,216,93,/gi, to: 'rgba(59,130,246,' },
    { from: /rgba\(231,200,90,/gi, to: 'rgba(59,130,246,' },

    // Tailwind Classes
    { from: /bg-yellow-500/gi, to: 'bg-blue-600' },
    { from: /text-yellow-400/gi, to: 'text-blue-400' },
    { from: /text-yellow-500/gi, to: 'text-blue-500' },
    { from: /border-yellow-500/gi, to: 'border-blue-500' },
    { from: /bg-amber-500/gi, to: 'bg-blue-600' },
    { from: /text-amber-500/gi, to: 'text-blue-500' },
    { from: /text-amber-400/gi, to: 'text-blue-400' },
    { from: /border-amber-500/gi, to: 'border-blue-500' },
    { from: /bg-orange-500/gi, to: 'bg-blue-600' },
    { from: /text-orange-500/gi, to: 'text-blue-500' },
    { from: /text-orange-400/gi, to: 'text-blue-400' },
    { from: /border-orange-500/gi, to: 'border-blue-500' },
    
    // Text Branding (Final Sweep)
    { from: /THANGAM LOGISTICS/gi, to: 'THANGAM AGENCY' },
    { from: /Thangam Logistics/gi, to: 'Thangam Agency' },
    { from: /Thangam Ops/gi, to: 'Thangam Agency' },
    { from: /AUTONOMOUS HUB ENGINE/gi, to: 'CONSTRUCTION MATERIALS' },
    { from: /Autonomous Hub Engine/gi, to: 'Construction Materials' }
];

function processDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            processDirectory(fullPath);
        } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css') || file.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;
            
            for (const r of replacements) {
                content = content.replace(r.from, r.to);
            }
            
            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    }
}

console.log('--- Starting Comprehensive Theme Update ---');
processDirectory(rootDir);
processDirectory('e:/logistics-platform/frontend/public');
console.log('--- Theme Update Complete ---');
