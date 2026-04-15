const logger = require('../utils/logger');
const { models } = require('../config/database');
const { OrderPipeline } = models;

/**
 * AGI Order Service - Autonomous Decision Logic for Orders
 */
class AGIOrderService {
    /**
     * Performs a comprehensive risk assessment for a new order
     */
    async assessOrderRisk(order, items) {
        logger.info(`AGI: Starting risk assessment for Order ${order.order_id || order.id}`);

        // Business Logic: Risk estimation based on value and volume
        const fraudScore = order.total_amount > 5000 ? 0.4 : 0.1;
        const fulfillmentRisk = items.length > 20 ? 0.3 : 0.1;
        const creditRisk = 0.05; 
        
        const overallScore = (fraudScore * 0.5 + creditRisk * 0.3 + fulfillmentRisk * 0.2);
        const autoApprove = overallScore < 0.3;
        const recommendation = autoApprove ? 'APPROVE' : 'REVIEW';

        // Update Order with AI results
        await order.update({
            ai_risk_score: overallScore,
            ai_fraud_probability: fraudScore,
            ai_recommended_action: recommendation,
            manual_review_required: !autoApprove
        });

        // 🤖 Multi-module Real-time Sync
        try {
            require('../websocket').getIO().emit('order_risk_update', {
                order_id: order.id || order.order_id,
                risk_level: recommendation === 'APPROVE' ? 'LOW' : 'HIGH',
                score: overallScore
            });
        } catch (e) {}

        return { overallScore, recommendation };
    }

    /**
     * Autonomous Status Transitions based on AI decisions
     */
    async processStatusTrigger(order, triggerType, context = {}) {
        logger.info(`AGI: Processing trigger '${triggerType}' for Order ${order.order_id || order.id}`);

        let newStatus = order.status;
        let reason = '';

        if (triggerType === 'RISK_ASSESSED') {
            if (order.ai_risk_score < 0.3) {
                newStatus = 'processing';
                reason = 'AI: Risk score low, moving to fulfillment.';
            } else if (order.ai_risk_score > 0.7) {
                newStatus = 'on_hold';
                reason = 'AI: High risk detected, flagged for manual review.';
            }
        }

        if (newStatus !== order.status) {
            const oldStatus = order.status;
            await order.update({ status: newStatus });

            await OrderPipeline.create({
                order_id: order.order_id,
                stage: newStatus
            });

            logger.info(`AGI: Order transitioned ${oldStatus} -> ${newStatus}`);
        }
    }
}

module.exports = new AGIOrderService();
