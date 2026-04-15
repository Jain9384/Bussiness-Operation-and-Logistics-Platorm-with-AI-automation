const { Order, Risk, Logistics } = require('../models');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');
const { emitAnalyticsUpdate } = require('../websocket');

class RiskScoringService {
    /**
     * Analyzes an order and generates a risk score (0-100)
     * Step 6 of Self-Healing Dashboard
     */
    async analyzeAndScoreOrder(orderId) {
        try {
            const order = await Order.findByPk(orderId);
            if (!order) return null;

            // Simulated AI Analysis (Step 6)
            // In a production environment, this would call weather/traffic APIs
            const weatherRisk = Math.floor(Math.random() * 30);
            const trafficRisk = Math.floor(Math.random() * 40);
            const delayPenalty = order.status === 'Delayed' ? 20 : 0;
            
            const totalRiskScore = Math.min(100, weatherRisk + trafficRisk + delayPenalty);
            let riskLevel = 'LOW';
            if (totalRiskScore > 70) riskLevel = 'CRITICAL';
            else if (totalRiskScore > 40) riskLevel = 'MEDIUM';

            // Store in database
            const riskRecord = await Risk.create({
                id: uuidv4(),
                module: 'ORDER',
                reference_id: order.order_number,
                risk_type: 'AI_PREDICTIVE_DELAY',
                risk_level: riskLevel,
                risk_score: totalRiskScore,
                description: `AI Analysis: Weather(${weatherRisk}%) + Traffic(${trafficRisk}%) + Priority(${order.priority}).`,
                status: 'Active',
                factor_data: { weather: weatherRisk, traffic: trafficRisk, status: order.status }
            });

            logger.info(`[RiskAI] Generated score ${totalRiskScore} for Order ${order.order_number}`);
            
            // Push update to UI via WebSocket
            emitAnalyticsUpdate('RISK_DETECTED');
            
            return riskRecord;
        } catch (error) {
            logger.error('[RiskAI] Analysis failed:', error.message);
            return null;
        }
    }

    /**
     * Batch process risks for all active orders
     */
    async processGlobalRisk() {
        const activeOrders = await Order.findAll({ limit: 5 });
        for (const order of activeOrders) {
            await this.analyzeAndScoreOrder(order.id);
        }
    }
}

module.exports = new RiskScoringService();
