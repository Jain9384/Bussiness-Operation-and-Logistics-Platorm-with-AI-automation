const { sequelize, models } = require('../config/database');
const { Order, Risk, UserLoginLog, AuditLog, InventoryAsset, LogisticsPerformance } = models;
const { emitAnalyticsUpdate } = require('../websocket');
const logger = require('../utils/logger');

// Simulate bounded random coordinates (e.g. US bounds)
const getRandomGeo = () => {
    const lat = (Math.random() * 24.5) + 25.0;  // 25.0 to 49.5 (US Lat)
    const lng = (Math.random() * 50) - 125.0;   // -125.0 to -75.0 (US Lng)
    return { latitude: lat.toFixed(4), longitude: lng.toFixed(4) };
};

const runSimulation = async () => {
    logger.info('[Simulator] Starting real-time traffic generation...');
    
    setInterval(async () => {
        try {
            const chance = Math.random();

            // 1. Simulate Module Engagement (AuditLog) 
            const modules = ['SALES', 'INVENTORY', 'LOGISTICS', 'RISK', 'AI', 'HR'];
            const randomModule = modules[Math.floor(Math.random() * modules.length)];
            await AuditLog.create({
                user_id: `SYS_${Math.floor(Math.random() * 1000)}`,
                action: 'ACCESS',
                module: randomModule,
                details: 'Simulated realtime tracking event',
                ip_address: '127.0.0.1'
            });

            // 2. Simulate User Login
            await UserLoginLog.create({
                user_id: '1',
                login_time: new Date(),
                ip_address: '127.0.0.1',
                status: 'Success'
            });

            // 3. Simulate Heatmap / Risk Delays (30% chance)
            if (chance > 0.7) {
                const geo = getRandomGeo();
                await Risk.create({
                    target_type: 'Order',
                    target_id: `ORD-SIM-${Math.floor(Math.random() * 1000)}`,
                    risk_type: 'Delay',
                    description: 'Simulated extreme weather delay',
                    severity: chance > 0.9 ? 'CRITICAL' : 'HIGH',
                    risk_score: Math.floor(Math.random() * 40) + 60, // 60 to 100
                    status: 'Active',
                    latitude: geo.latitude,
                    longitude: geo.longitude
                });
                
                await emitAnalyticsUpdate('RISK_DETECTED');
            }

            // 4. Simulate Inventory Fluctuations (60% chance)
            if (chance < 0.6) {
                const asset = await InventoryAsset.findOne({ order: sequelize.random() });
                if (asset) {
                    const diff = Math.floor(Math.random() * 20) - 10; // -10 to +10
                    asset.current_stock = Math.max(0, asset.current_stock + diff);
                    await asset.save();
                }
            }

            // Always trigger a refresh signal for the Live Dashboard Event Pipeline
            await emitAnalyticsUpdate('data_refresh');

            logger.info(`[Simulator] Traffic tick executed successfully. Emitted refresh.`);
        } catch (err) {
            logger.error('[Simulator] Tick failed:', err.message);
        }
    }, 4500); // Fire every 4.5 seconds
};

runSimulation();
