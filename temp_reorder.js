const fs = require('fs');
const path = 'e:/logistics-platform/frontend/src/pages/AnalyticsDashboard/AnalyticsDashboard.jsx';
let content = fs.readFileSync(path, 'utf8');

// We will extract all the blocks out manually from inside <div className="dashboard-grid">
const gridStartPattern = /<div className="dashboard-grid">/;
const gridEndPattern = /<\/div>\s*<\/motion\.div>\s*\);\s*};\s*const StatCard/s;

const startMatch = content.match(gridStartPattern);
const endMatch = content.match(gridEndPattern);

const beforeGrid = content.substring(0, startMatch.index + startMatch[0].length);
const gridContent = content.substring(startMatch.index + startMatch[0].length, endMatch.index);
const afterGrid = content.substring(endMatch.index);

// Now let's extract each block using their header comments.
// 1. KPIs
const kpiContent = gridContent.match(/\{\/\*\s*1\.\s*KPIs\s*\*\/\}[\s\S]*?(?=\{\/\*\s*2\.\s*AI Insights\s*\*\/})/)[0];
const aiContent = gridContent.match(/\{\/\*\s*2\.\s*AI Insights\s*\*\/\}[\s\S]*?(?=\{\/\*\s*3\.\s*Heatmap\s*\*\/})/)[0];
const geoHeatmapContent = gridContent.match(/\{\/\*\s*3\.\s*Heatmap\s*\*\/\}[\s\S]*?(?=\{\/\*\s*4\.\s*Login Matrix\s*\*\/})/)[0];
const loginContent = gridContent.match(/\{\/\*\s*4\.\s*Login Matrix\s*\*\/\}[\s\S]*?(?=\{\/\*\s*5\.\s*Sales Chart\s*\*\/})/)[0];
const salesContent = gridContent.match(/\{\/\*\s*5\.\s*Sales Chart\s*\*\/\}[\s\S]*?(?=\{\/\*\s*6\.\s*Split Sections \(Activity & Bottlenecks\)\s*\*\/})/)[0];
const split1Content = gridContent.match(/\{\/\*\s*6\.\s*Split Sections \(Activity & Bottlenecks\)\s*\*\/\}[\s\S]*?(?=\{\/\*\s*7\.\s*Split Sections \(Inventory & Risks\)\s*\*\/})/)[0];
const split2Content = gridContent.match(/\{\/\*\s*7\.\s*Split Sections \(Inventory & Risks\)\s*\*\/\}[\s\S]*?(?=\{\/\*\s*8\.\s*Restored Modules\s*\*\/})/)[0];

const restoredModulesContentMatch = gridContent.match(/\{\/\*\s*8\.\s*Restored Modules\s*\*\/\}[\s\S]*?(?=\{\/\*\s*9\.\s*Footer Summary\s*\*\/})/);
let restoredContent = restoredModulesContentMatch[0];

const footerContentMatch = gridContent.match(/\{\/\*\s*9\.\s*Footer Summary\s*\*\/\}[\s\S]*$/);
let operationalSummary = footerContentMatch[0];

// Transform the restored modules to col-12 instead of col-6
restoredContent = restoredContent.replace(/className="col-6"/g, 'className="col-12"');
// Split restored content into the two blocks (Delay Heatmap and Module Engagement)
// The first one starts with <div className="col-12"> and ends before the second <div className="col-12">
const restoredParts = restoredContent.split('<div className="col-12">');
// restoredParts[0] is just the comment
const delayHeatmap = '<div className="col-12">' + restoredParts[1];
const moduleEngagement = '<div className="col-12">' + restoredParts[2];


// Reconstruction
let newGridContent = `
${kpiContent}
${aiContent}
                {/* 3. Operational Summary */}
${operationalSummary.replace(/\{\/\* 9\. Footer Summary \*\/\}\s*<div className="col-12">/, '<div className="col-12">')}
${geoHeatmapContent.replace(/\{\/\* 3\. Heatmap \*\/\}/, '{/* 4. Geographic Risk Heatmap */}')}
${loginContent.replace(/\{\/\* 4\. Login Matrix \*\/\}/, '{/* 5. Login Activity Matrix */}')}
${salesContent.replace(/\{\/\* 5\. Sales Chart \*\/\}/, '{/* 6. Sales Overview */}')}
                {/* 7. Module Engagement */}
                ${moduleEngagement}
                {/* 8. Logistics Delay Heatmap */}
                ${delayHeatmap.replace(/\{\/\* 8\. Restored Modules \*\/\}/, '')}
${split1Content.replace(/\{\/\* 6\. Split Sections \(Activity & Bottlenecks\) \*\/\}/, '{/* 9. Monthly Activity & Critical Bottlenecks */}')}
${split2Content.replace(/\{\/\* 7\. Split Sections \(Inventory & Risks\) \*\/\}/, '{/* 10. Inventory Pressure & Risk Alerts */}')}
`;

fs.writeFileSync(path, beforeGrid + newGridContent.trimEnd() + '\n            ' + afterGrid);
console.log('Reordering completed successfully!');
