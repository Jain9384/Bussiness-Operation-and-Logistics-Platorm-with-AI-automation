const googleMapsService = require('./googleMapsService');
const openWeatherService = require('./openWeatherService');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

class RiskIntelligenceService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: "text-embedding-004" });
        this.apiCache = new Map();
        this.CACHE_TTL = 5 * 60 * 1000; // 5 minutes
    }

    /**
     * Haversine Distance Fallback
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        if (!lat1 || !lon1 || !lat2 || !lon2) return 50; // Default 50km if coords missing
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) *
            Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    /**
     * Core Engine: Calculate and Persist Risk for an Order
     */
    async calculateAndPersist(orderId) {
        try {
            const { models } = require('../config/database');
            const { Risk, Order, OrderItem, InventoryAsset, Employee } = models;
            
            const order = await Order.findByPk(orderId, {
                include: [
                    { model: OrderItem, as: 'items', include: [{ model: InventoryAsset, as: 'asset' }] },
                    { model: Employee, as: 'assigned_employee' }
                ]
            });

            if (!order) throw new Error(`Order ${orderId} not found`);

            // 1. Fetch External Signals (with Caching)
            const location = order.shipping_address?.city || order.location || 'Mumbai';
            const signals = await this._fetchSignals(location);

            // 2. Factor Scoring Logic (Per User Rules)
            const scores = await this._computeScores(order, signals);

            // 3. Risk Calculation
            const totalScore = scores.driver + scores.weather + scores.traffic + scores.inventory;
            
            let riskLevel = 'LOW';
            if (totalScore > 10) riskLevel = 'CRITICAL';
            else if (totalScore >= 8) riskLevel = 'HIGH';
            else if (totalScore >= 5) riskLevel = 'MEDIUM';

            // 4. Delay Prediction Engine
            // delay = (traffic_delay_minutes * 0.5) + (weather_score * 10) + (distance_km * 0.3)
            const trafficDelay = signals.traffic?.delay_minutes || 15; // Default 15m
            const weatherScore = scores.weather;
            const distance = signals.traffic?.distance_km || 30; // Default 30km
            
            const delayProbRaw = (trafficDelay * 0.5) + (weatherScore * 10) + (distance * 0.3);
            const delayProbability = Math.min(99, Math.max(10, delayProbRaw)); // Normalized between 10-99%

            const estDaysDelay = Math.max(0, Math.ceil(delayProbability / 20));
            let finalDescription = estDaysDelay > 0 
                ? `Delivery delayed by ${estDaysDelay} days` 
                : `Delivery impacted by operational factors`;

            if (trafficDelay > 30) finalDescription += ` due to severe traffic`;
            else if (weatherScore === 3) finalDescription += ` due to critical weather`;

            // 5. UPSERT logic (Atomic)
            const [risk, created] = await Risk.findOrCreate({
                where: {
                    module: 'ORDER',
                    reference_id: order.id
                },
                defaults: {
                    risk_type: 'Order Logistics Risk',
                    risk_level: riskLevel,
                    risk_score: totalScore,
                    delay_probability: delayProbability,
                    factor_data: scores,
                    description: finalDescription,
                    status: 'Active'
                }
            });

            if (!created) {
                // Update
                risk.risk_level = riskLevel;
                risk.risk_score = totalScore;
                risk.delay_probability = delayProbability;
                risk.factor_data = scores;
                risk.updated_at = new Date();
                await risk.save();
            }

            // 6. Vector Embedding & Anomaly Detection
            await this._handleVectors(order, totalScore, delayProbability, scores);

            // 7. Socket.io Emission
            try {
                const { getIO } = require('../websocket');
                const io = getIO();
                if (io) {
                    io.emit('order_risk_update', {
                        order_id: order.order_id,
                        risk_level: riskLevel,
                        risk_score: totalScore,
                        delay_probability: delayProbability
                    });
                }
            } catch (ioErr) { /* ignore */ }

            return risk;

        } catch (error) {
            console.error("Risk Engine Failure", error);
            logger.error(`[Risk Engine] Failed for order ${orderId}:`, error.message);
        }
    }

    async _fetchSignals(location) {
        const cacheKey = `signals_${location}`;
        if (this.apiCache.has(cacheKey)) {
            const cached = this.apiCache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.CACHE_TTL) return cached.data;
        }

        // Parallel Fetch with individual fallbacks
        const [weather, traffic] = await Promise.all([
            openWeatherService.getWeatherRisk(location).catch(() => ({ _fallback: true, condition: 'Cloudy', score: 2 })),
            googleMapsService.getTrafficRisk('Warehouse Main', location).catch(() => ({ _fallback: true, delay_minutes: 20, distance_km: 25 }))
        ]);

        const data = { weather, traffic };
        this.apiCache.set(cacheKey, { timestamp: Date.now(), data });
        return data;
    }

    async _computeScores(order, signals) {
        // Driver: Assigned -> 1, Not assigned -> 3
        const driverScore = order.assigned_employee ? 1 : 3;

        // Weather: Rain/Storm -> 3, Cloudy -> 2, Default -> 2
        let weatherScore = 2;
        const weatherCond = (signals.weather?.condition || '').toLowerCase();
        if (weatherCond.includes('rain') || weatherCond.includes('storm') || weatherCond.includes('thunder')) weatherScore = 3;
        else if (weatherCond.includes('cloud')) weatherScore = 2;

        // Traffic: Delay > 30 min -> 3, 10–30 -> 2, Default -> 2
        let trafficScore = 2;
        const delay = signals.traffic?.delay_minutes || 15;
        if (delay > 30) trafficScore = 3;
        else if (delay >= 10) trafficScore = 2;

        // Inventory: Out of stock -> 4, Low stock -> 3, Available -> 1
        let inventoryScore = 1;
        if (order.items && order.items.length > 0) {
            const lowStockItems = order.items.filter(item => {
                const asset = item.asset;
                return asset && asset.current_stock <= asset.critical_threshold;
            });
            const outOfStockItems = order.items.filter(item => {
                const asset = item.asset;
                return asset && asset.current_stock <= 0;
            });

            if (outOfStockItems.length > 0) inventoryScore = 4;
            else if (lowStockItems.length > 0) inventoryScore = 3;
        }

        return {
            driver: driverScore,
            weather: weatherScore,
            traffic: trafficScore,
            inventory: inventoryScore
        };
    }

    async _handleVectors(order, score, delay, factors) {
        try {
            const { models } = require('../config/database');
            const { OrderRiskEmbedding } = models;

            // Generate clean feature string for embedding
            const featureString = `Order: ${order.order_id}, Risk: ${score}, Delay: ${delay}%, Status: ${order.status}, Driver: ${order.assigned_employee ? 'Yes' : 'No'}, Weather: ${factors.weather}, Traffic: ${factors.traffic}`;
            
            const result = await this.model.embedContent(featureString);
            const embedding = result.embedding.values;

            // Store in Embedding Table
            await OrderRiskEmbedding.create({
                order_id: order.id,
                embedding: embedding,
                metadata: { score, delay, factors, timestamp: new Date() }
            });

            // 🧠 Anomaly Detection (Simple Heuristic for now, Vector Similarity can be added later)
            // Historical comparison could be done here with a similarity query
            // For now, use the user's deviation rules based on a hypothetical baseline of 5
            const baseline = 5;
            const deviation = Math.abs(score - baseline) / baseline;

            if (deviation >= 0.5) {
                logger.warn(`🚨 [Risk Anomaly] HIGH anomaly detected for Order ${order.order_id}. Deviation: ${(deviation*100).toFixed(0)}%`);
                // Trigger specific alert if needed
            } else if (deviation >= 0.3) {
                logger.info(`⚠️ [Risk Anomaly] MEDIUM anomaly for Order ${order.order_id}. Deviation: ${(deviation*100).toFixed(0)}%`);
            }

        } catch (err) {
            console.error("Vector Storage Failure", err);
        }
    }
}

module.exports = new RiskIntelligenceService();
