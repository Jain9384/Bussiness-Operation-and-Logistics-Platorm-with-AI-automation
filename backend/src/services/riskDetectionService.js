const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { Risk, RealTimeAlert, AnomalyDetection, RiskTelemetry, Order, InventoryAsset } = models;
const { Op } = require('sequelize');

/**
 * Risk Detection Service - Autonomous Risk Monitoring
 */
const riskDetectionService = {

    /**
     * Compute and inject System Risk Telemetry
     */
    async updateRiskTelemetry() {
        try {
            const activeRisks = await Risk.findAll({ where: { status: 'Active' } });
            const total = activeRisks.length;
            const avgScore = total > 0 ? activeRisks.reduce((sum, r) => sum + parseFloat(r.risk_score || 0), 0) / total : 0;

            await RiskTelemetry.create({
                system_risk_score: avgScore,
                total_active_risks: total
            });
            
            logger.info(`AGI: Telemetry Injected - System Risk: ${avgScore.toFixed(2)}`);
        } catch (e) {
            logger.error('AGI: Telemetry injection failed:', e);
        }
    },

    /**
     * Analyze Order Risk (Geocoding/Weather/Traffic)
     */
    async analyzeOrderRisk(order, items) {
        try {
            logger.info(`AGI: Analyzing Risk for Order ${order.id}`);

            // Mocked calculations for demo (typically calls external APIs)
            const risk_level = order.total_amount > 5000 ? 'High' : 'Low';
            const risk_score = order.total_amount > 5000 ? 7.5 : 1.2;

            const risk = await Risk.create({
                module: 'Orders',
                reference_id: order.id,
                risk_type: 'Order Risk',
                risk_level: risk_level,
                risk_score: risk_score,
                description: `Autonomous assessment for Order ${order.order_id || order.id}`,
                status: 'Active'
            });

            setImmediate(() => this.updateRiskTelemetry().catch(e => {}));
            return risk;
        } catch (error) {
            logger.error('AGI: Order Risk Analysis Failed:', error);
            return null;
        }
    },

    /**
     * Check Inventory Risk
     */
    async checkInventoryRisk(asset) {
        try {
            const stock = asset.current_stock;
            const threshold = asset.critical_threshold || 10;

            if (stock <= threshold) {
                const risk = await Risk.create({
                    module: 'Inventory',
                    reference_id: asset.id,
                    risk_type: 'Inventory Risk',
                    risk_level: stock === 0 ? 'Critical' : 'High',
                    risk_score: stock === 0 ? 9.0 : 6.5,
                    description: `Low stock detected for ${asset.asset_name}. Current: ${stock}`,
                    status: 'Active'
                });
                
                await RealTimeAlert.create({
                    module: 'Inventory',
                    message: `Critical Stock Alert: ${asset.asset_name} is at ${stock} units.`,
                    severity: stock === 0 ? 'Critical' : 'High'
                });

                setImmediate(() => this.updateRiskTelemetry().catch(e => {}));
                return risk;
            }
        } catch (e) {
            logger.error('AGI: Inventory risk check failed:', e);
        }
    }
};

module.exports = riskDetectionService;
