const riskDetectionService = require('./src/services/riskDetectionService');
const database = require('./src/config/database');
const { setupWebSocket } = require('./src/websocket');

(async () => {
    try {
        await database.initialize({ alter: false });
        setupWebSocket({}); // mockup server
        
        console.log("Calling startInventoryScanner directly and executing logic...");
        const { sequelize } = require('./src/config/database');
        
        const [items] = await sequelize.query(`
            SELECT * FROM inventory_assets
            WHERE quantity <= critical_threshold OR quantity = 0
        `);
        console.log("Assets Found:", items);

        for (const item of items) {
            const [existingRisk] = await sequelize.query(`
                SELECT id FROM risks 
                WHERE product_id = :id 
                AND risk_type = 'Inventory Risk' 
                AND created_at > NOW() - INTERVAL '24 hours'
                LIMIT 1
            `, { replacements: { id: item.id } });

            console.log("Existing Risk:", existingRisk);

            if (existingRisk.length === 0) {
                console.log("Attempting to create risk for", item.id);
                try {
                    const io = require('./src/websocket').getIO();
                    if(io) {
                        console.log("Socket IO is available.");
                        await riskDetectionService.checkInventoryRisk(item);
                        console.log("Check Inventory Risk ran!");
                    } else {
                        console.log("SOCKET IO is undefined! Thus we didn't run the risk insertion!");
                    }
                } catch(e) {
                    console.error("INNER ERROR:", e);
                }
            }
        }
    } catch (e) {
        console.error("OUTER ERROR:", e);
    } finally {
        process.exit(0);
    }
})();
