require('dotenv').config();
const db = require('./src/config/database');
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function fixAIPipeline() {
  try {
    await db.sequelize.authenticate();
    console.log('[1/5] DB connected OK');

    // Check row counts via raw SQL
    const [counts] = await db.sequelize.query(
      `SELECT
        (SELECT COUNT(*) FROM inventory_assets) as inv,
        (SELECT COUNT(*) FROM orders) as ord,
        (SELECT COUNT(*) FROM employees) as emp,
        (SELECT COUNT(*) FROM risks) as risks,
        (SELECT COUNT(*) FROM shipments) as shipments`
    );
    console.log('[2/5] Row counts:', JSON.stringify(counts[0]));

    // Test Gemini API key
    const key = process.env.GEMINI_API_KEY;
    if (!key) { console.error('NO GEMINI KEY'); process.exit(1); }

    const genAI = new GoogleGenerativeAI(key);
    const models = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-pro'];
    let workingModel = null;
    for (const m of models) {
      try {
        const model = genAI.getGenerativeModel({ model: m });
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: 'Reply ONLINE' }] }],
          generationConfig: { maxOutputTokens: 5 }
        });
        const text = result.response.text();
        console.log(`[3/5] Gemini model "${m}" OK: "${text.trim()}"`);
        workingModel = m;
        break;
      } catch (e) {
        console.warn(`[3/5] Model "${m}" failed: ${e.message.substring(0,80)}`);
      }
    }

    if (!workingModel) {
      console.error('[FAIL] No working Gemini model found');
      process.exit(1);
    }

    // Test a real intelligence query
    const { InventoryAsset, Order, Employee } = db.models;
    const invCount = InventoryAsset ? await InventoryAsset.count() : 'MODEL_MISSING';
    const ordCount = Order ? await Order.count() : 'MODEL_MISSING';
    const empCount = Employee ? await Employee.count() : 'MODEL_MISSING';
    console.log(`[4/5] Sequelize models: inv=${invCount}, ord=${ordCount}, emp=${empCount}`);

    // Test enterprise copilot directly
    const copilot = require('./src/services/enterpriseCopilot');
    const response = await copilot.processQuery('Give me a system overview');
    console.log(`[5/5] Copilot response (first 300 chars):\n${response.substring(0, 300)}`);

    process.exit(0);
  } catch (e) {
    console.error('FATAL:', e.message);
    process.exit(1);
  }
}
fixAIPipeline();
