const translationPipeline = require('./backend/src/services/translationPipeline');
require('dotenv').config({ path: './backend/.env' });

const sampleResponse = `🔹 Inventory & Stock Monitor

🔹 Key Data
Total Products: 45
Low Stock Items: 12
Total Inventory Value: ₹15,40,000
Low Assets: Cement, Steel Rods, Bricks

🔹 Insights
12 items are below safety thresholds.
| Asset Name | Current Stock | Unit Price | Total Value |
|:--- |:--- |:--- |:--- |
| Cement | 50 bags | ₹450 | ₹22,500 |
| Steel Rods | 200 kg | ₹65 | ₹13,000 |

🔹 Recommendations
Review low-stock alerts and initiate replenishment.`;

async function testTranslation() {
    console.log("Testing Malayalam Translation...");
    try {
        const translated = await translationPipeline.translateToUserLanguage(sampleResponse, 'ml');
        console.log("--- TRANSLATED RESPONSE ---");
        console.log(translated);
        console.log("---------------------------");
    } catch (error) {
        console.error("Translation failed:", error);
    }
}

testTranslation();
