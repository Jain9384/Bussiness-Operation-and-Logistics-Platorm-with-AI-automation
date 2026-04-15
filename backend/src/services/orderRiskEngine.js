const logger = require('../utils/logger');
const { models } = require('../config/database');

/**
 * Enterprise Risk Engine - Real-Time Validation
 */
async function calculateRealtimeOrderRisk(orderId) {
    try {
        // 1. Fetch live order data
        const order = await models.Order.findByPk(orderId, {
            include: [
                { model: models.OrderItem, as: 'items', include: [{ model: models.InventoryAsset, as: 'asset' }] }
            ]
        });
        if (!order) return null;

        let score = 0;
        let reasons = [];

        // 2. Assess Inventory Risk
        let isOutOfStock = false;
        let isLowStock = false;

        if (order.items && order.items.length > 0) {
            for (const item of order.items) {
               if (item.asset) {
                   if (item.asset.current_stock === 0) isOutOfStock = true;
                   else if (item.asset.current_stock <= item.asset.critical_threshold) isLowStock = true;
               }
            }
        }

        if (isOutOfStock) { score += 30; reasons.push("Out of stock"); }
        else if (isLowStock) { score += 20; reasons.push("Low stock"); }

        // 3. Logistics Traffic Delay (Simulated external Google Maps API)
        const traffic_delay = Math.floor(Math.random() * 60); 
        if (traffic_delay > 30) { score += 20; reasons.push(`Traffic delay`); }

        // 4. Weather Conditions (Simulated external OpenWeather API)
        const weathers = ["storm", "heavy_rain", "clear", "cloudy", "sunny"];
        const weather = weathers[Math.floor(Math.random() * weathers.length)];
        if (weather === "storm" || weather === "heavy_rain") { score += 15; reasons.push(`Bad weather`); }

        // 5. Supplier Delay Tracking
        const supplier_delay = Math.floor(Math.random() * 5);
        if (supplier_delay > 3) { score += 15; reasons.push(`Supplier delay`); }

        // 6. Geographic / Location Risk
        const location_risk = (Math.random() > 0.8) ? "high" : "low";
        if (location_risk === "high") { score += 10; reasons.push("High-risk zone"); }

        // Cap Risk Score
        if (score > 100) score = 100;
        let level = score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";

        // Delay Output Probability Logic
        const weatherScore = (weather === "storm" || weather === "heavy_rain") ? 3 : (weather === "cloudy" ? 1 : 0);
        const distanceKm = Math.floor(Math.random() * 500); 

        const delay = (
            (traffic_delay * 0.5) +
            (weatherScore * 10) +
            (distanceKm * 0.3)
        );

        const delayProbability = Math.min(100, Math.round(delay));

        // 7. Store Result in PostgreSQL natively using OrderRisk
        if (models.OrderRisk) {
            const [riskRecord, created] = await models.OrderRisk.findOrCreate({
                where: { order_id: order.id },
                defaults: { risk_score: score, risk_level: level, reasons: reasons, delay_probability: delayProbability }
            });

            if (!created) {
                await riskRecord.update({ risk_score: score, risk_level: level, reasons: reasons, delay_probability: delayProbability });
            }
            
            // 8. Stream output directly to Dashboard UI over WebSockets
            try {
                const io = require('../websocket').getIO();
                io.emit('order_risk_update', {
                    order_id: order.order_number || order.id,
                    risk_score: score,
                    risk_level: level,
                    reasons: reasons,
                    delay_probability: delayProbability
                });
            } catch(e) {}
        } else {
            console.warn("OrderRisk model not initialized.");
        }

        return { score, level, reasons, delay_probability: delayProbability };

    } catch (e) {
        logger.error(`OrderRiskEngine Calculation Error: ${e.message}`);
        return null;
    }
}

module.exports = { calculateRealtimeOrderRisk };
