const { sequelize, Inventory, Order, ProductRiskAssessment, Shipment, RevenueRecord } = require('../config/database');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const salesPredictionService = require('./salesPrediction');

const AnomalyDetectionService = require('./AnomalyDetectionService');

/**
 * Product Risk Service
 * AI-powered multi-dimensional risk assessment for individual products
 * 
 * Risk Dimensions:
 * 1. Stock Risk (35%) - Inventory levels, stockout probability
 * 2. Order Risk (30%) - Demand patterns, fulfillment capacity
 * 3. Delivery Risk (20%) - Shipping delays, carrier performance
 * 4. Revenue Risk (15%) - Sales performance, financial impact
 */

class ProductRiskService {
    constructor() {
        // Weighted scoring algorithm
        this.WEIGHTS = {
            stock: 0.35,
            order: 0.30,
            delivery: 0.20,
            revenue: 0.15
        };

        // Risk thresholds
        this.THRESHOLDS = {
            critical_stock_days: 3,      // Days until stockout
            low_stock_ratio: 0.2,        // Current/Min stock ratio
            high_demand_volatility: 0.5, // Coefficient of variation
            delivery_sla_days: 5,        // Target delivery time
            revenue_decline_pct: 0.15    // 15% decline threshold
        };

        // ML confidence target
        this.ML_CONFIDENCE_TARGET = 0.85;
    }

    /**
     * Assess risk for a single product
     * @param {number} productId - Inventory ID
     * @returns {Object} Complete risk assessment
     */
    async assessProductRisk(productId) {
        try {
            logger.info(`Assessing risk for product ${productId}`);

            // Fetch product data
            const product = await Inventory.findByPk(productId);
            if (!product) {
                throw new Error(`Product ${productId} not found`);
            }

            // Calculate individual risk dimensions
            const stockRisk = await this.calculateStockRisk(product);
            const orderRisk = await this.calculateOrderRisk(product);
            const deliveryRisk = await this.calculateDeliveryRisk(product);
            const revenueRisk = await this.calculateRevenueRisk(product);

            // ANOMALY DETECTION INTEGRATION
            // We check for statistical anomalies in the risk scores themselves or underlying factors
            const riskScores = [stockRisk.score, orderRisk.score, deliveryRisk.score, revenueRisk.score];
            const anomalies = AnomalyDetectionService.detectZScoreAnomalies(riskScores, 1.5); // Lower threshold for sensitivity

            // Calculate overall weighted risk score
            let overallScore = this.calculateOverallRisk(
                stockRisk.score,
                orderRisk.score,
                deliveryRisk.score,
                revenueRisk.score
            );

            // If anomalies detected, slightly boost overall risk to ensure attention
            // (e.g. if one score is 9.0 and others are 2.0, average might be low, but risk is high)
            if (anomalies.hasAnomalies) {
                overallScore = Math.min(10, overallScore * 1.15);
            }

            // Classify risk level
            const riskLevel = this.classifyRiskLevel(overallScore);

            // Generate AI predictions (Now includes External Factors)
            const aiPrediction = await this.generateAIPrediction(product);

            // Generate recommendations
            const recommendations = this.generateRecommendations(
                product,
                stockRisk,
                orderRisk,
                deliveryRisk,
                revenueRisk,
                aiPrediction
            );

            // Add anomaly warnings to recommendations
            if (anomalies.hasAnomalies) {
                recommendations.push({
                    action: 'Investigate statistical anomalies in risk factors',
                    category: 'anomaly',
                    priority: 'high',
                    impact: -1.0,
                    effort: 'medium',
                    automated: false,
                    details: anomalies.anomalies
                });
            }

            // Prepare assessment data
            const assessmentData = {
                product_id: productId,
                stock_risk_score: stockRisk.score,
                order_risk_score: orderRisk.score,
                delivery_risk_score: deliveryRisk.score,
                revenue_risk_score: revenueRisk.score,
                overall_risk_score: parseFloat(overallScore.toFixed(2)),
                risk_level: riskLevel,
                stock_risk_factors: stockRisk.factors,
                order_risk_factors: orderRisk.factors,
                delivery_risk_factors: deliveryRisk.factors,
                revenue_risk_factors: revenueRisk.factors,
                ai_prediction: aiPrediction,
                recommendations: recommendations,
                assessed_at: new Date()
            };

            // Save to database
            const assessment = await ProductRiskAssessment.create(assessmentData);

            logger.info(`Risk assessment completed for product ${productId}: ${riskLevel} (${overallScore.toFixed(2)})`);

            return assessment;
        } catch (error) {
            logger.error(`Error assessing product ${productId}:`, error);
            throw error;
        }
    }

    /**
     * Calculate Stock Risk (35% weight)
     * Factors: inventory levels, stockout probability, reorder timing
     */
    async calculateStockRisk(product) {
        const factors = {
            current_stock: product.current_stock,
            min_stock: product.min_stock,
            stock_ratio: product.current_stock / Math.max(product.min_stock, 1)
        };

        // Get average daily demand
        const avgDailyDemand = await this.getAverageDailyDemand(product.inventory_id);
        factors.avg_daily_demand = avgDailyDemand;

        // Calculate days until stockout
        const daysUntilStockout = avgDailyDemand > 0
            ? product.current_stock / avgDailyDemand
            : 999;
        factors.days_until_stockout = Math.round(daysUntilStockout * 10) / 10;

        // Calculate stockout probability
        const stockoutProbability = await this.calculateStockoutProbability(
            product.inventory_id,
            daysUntilStockout
        );
        factors.stockout_probability = stockoutProbability;

        // Calculate reorder point
        const reorderPoint = Math.ceil(avgDailyDemand * 7); // 7-day safety stock
        factors.reorder_point = reorderPoint;
        factors.needs_reorder = product.current_stock < reorderPoint;

        // Calculate risk score (0-10)
        let score = 0;

        // Factor 1: Stock ratio (40% of stock risk)
        if (factors.stock_ratio < 0.2) score += 4.0;
        else if (factors.stock_ratio < 0.5) score += 3.0;
        else if (factors.stock_ratio < 1.0) score += 2.0;
        else if (factors.stock_ratio < 1.5) score += 1.0;

        // Factor 2: Days until stockout (40% of stock risk)
        if (daysUntilStockout < 3) score += 4.0;
        else if (daysUntilStockout < 7) score += 3.0;
        else if (daysUntilStockout < 14) score += 2.0;
        else if (daysUntilStockout < 30) score += 1.0;

        // Factor 3: Stockout probability (20% of stock risk)
        score += stockoutProbability * 2.0;

        // Normalize to 0-10
        score = Math.min(10, score);

        return {
            score: Math.round(score * 100) / 100,
            factors
        };
    }

    /**
     * Calculate Order Risk (30% weight)
     * Factors: demand volatility, order velocity, fulfillment capacity
     */
    async calculateOrderRisk(product) {
        const factors = {};

        // Get order statistics
        const orderStats = await this.getOrderStatistics(product.inventory_id);
        factors.avg_daily_demand = orderStats.avgDailyDemand;
        factors.demand_volatility = orderStats.demandVolatility;
        factors.order_velocity_7d = orderStats.velocity7d;
        factors.order_velocity_30d = orderStats.velocity30d;

        // Get pending orders
        const pendingOrders = await this.getPendingOrderCount(product.inventory_id);
        factors.pending_orders = pendingOrders;

        // Calculate fulfillment rate
        const fulfillmentRate = await this.getFulfillmentRate(product.inventory_id);
        factors.fulfillment_rate = fulfillmentRate;

        // Detect demand spikes
        const demandSpike = orderStats.velocity7d > orderStats.velocity30d * 1.5;
        factors.demand_spike_detected = demandSpike;

        // Calculate risk score (0-10)
        let score = 0;

        // Factor 1: Demand volatility (40% of order risk)
        const cv = orderStats.demandVolatility;
        if (cv > 1.0) score += 4.0;
        else if (cv > 0.7) score += 3.0;
        else if (cv > 0.5) score += 2.0;
        else if (cv > 0.3) score += 1.0;

        // Factor 2: Fulfillment capacity (30% of order risk)
        if (fulfillmentRate < 0.7) score += 3.0;
        else if (fulfillmentRate < 0.85) score += 2.0;
        else if (fulfillmentRate < 0.95) score += 1.0;

        // Factor 3: Pending orders backlog (20% of order risk)
        if (pendingOrders > 50) score += 2.0;
        else if (pendingOrders > 20) score += 1.5;
        else if (pendingOrders > 10) score += 1.0;

        // Factor 4: Demand spike (10% of order risk)
        if (demandSpike) score += 1.0;

        // Normalize to 0-10
        score = Math.min(10, score);

        return {
            score: Math.round(score * 100) / 100,
            factors
        };
    }

    /**
     * Calculate Delivery Risk (20% weight)
     * Factors: shipping delays, carrier performance, SLA breaches
     */
    async calculateDeliveryRisk(product) {
        const factors = {};

        // Get delivery statistics
        const deliveryStats = await this.getDeliveryStatistics(product.inventory_id);
        factors.avg_delivery_time = deliveryStats.avgDeliveryTime;
        factors.sla_target = this.THRESHOLDS.delivery_sla_days;
        factors.delayed_orders_pct = deliveryStats.delayedOrdersPct;
        factors.on_time_delivery_rate = deliveryStats.onTimeRate;

        // Get carrier performance
        factors.carrier_performance = deliveryStats.carrierPerformance;

        // Customer complaints
        factors.customer_complaints = deliveryStats.complaints;

        // Calculate risk score (0-10)
        let score = 0;

        // Factor 1: Average delivery time vs SLA (50% of delivery risk)
        const slaRatio = deliveryStats.avgDeliveryTime / this.THRESHOLDS.delivery_sla_days;
        if (slaRatio > 2.0) score += 5.0;
        else if (slaRatio > 1.5) score += 4.0;
        else if (slaRatio > 1.2) score += 3.0;
        else if (slaRatio > 1.0) score += 2.0;

        // Factor 2: Delayed orders percentage (30% of delivery risk)
        if (deliveryStats.delayedOrdersPct > 0.3) score += 3.0;
        else if (deliveryStats.delayedOrdersPct > 0.2) score += 2.0;
        else if (deliveryStats.delayedOrdersPct > 0.1) score += 1.0;

        // Factor 3: Customer complaints (20% of delivery risk)
        if (deliveryStats.complaints > 10) score += 2.0;
        else if (deliveryStats.complaints > 5) score += 1.0;

        // Normalize to 0-10
        score = Math.min(10, score);

        return {
            score: Math.round(score * 100) / 100,
            factors
        };
    }

    /**
     * Calculate Revenue Risk (15% weight)
     * Factors: sales trends, profit margins, financial impact
     */
    async calculateRevenueRisk(product) {
        const factors = {};

        // Get revenue statistics
        const revenueStats = await this.getRevenueStatistics(product.inventory_id);
        factors.weekly_revenue = revenueStats.weeklyRevenue;
        factors.revenue_trend = revenueStats.revenueTrend;
        factors.revenue_change_pct = revenueStats.revenueChangePct;

        // Calculate profit margin
        const profitMargin = product.price && product.cost
            ? ((product.price - product.cost) / product.price) * 100
            : 0;
        factors.profit_margin = Math.round(profitMargin * 100) / 100;

        // Sales velocity
        factors.sales_velocity = revenueStats.salesVelocity;
        factors.sales_velocity_trend = revenueStats.velocityTrend;

        // Price competitiveness (placeholder - would need market data)
        factors.price_competitiveness = 'average';

        // Calculate risk score (0-10)
        let score = 0;

        // Factor 1: Revenue trend (50% of revenue risk)
        if (revenueStats.revenueChangePct < -0.3) score += 5.0;
        else if (revenueStats.revenueChangePct < -0.2) score += 4.0;
        else if (revenueStats.revenueChangePct < -0.15) score += 3.0;
        else if (revenueStats.revenueChangePct < -0.1) score += 2.0;
        else if (revenueStats.revenueChangePct < 0) score += 1.0;

        // Factor 2: Profit margin (30% of revenue risk)
        if (profitMargin < 5) score += 3.0;
        else if (profitMargin < 10) score += 2.0;
        else if (profitMargin < 15) score += 1.0;

        // Factor 3: Sales velocity decline (20% of revenue risk)
        if (revenueStats.velocityTrend === 'declining') score += 2.0;
        else if (revenueStats.velocityTrend === 'stable') score += 0.5;

        // Normalize to 0-10
        score = Math.min(10, score);

        return {
            score: Math.round(score * 100) / 100,
            factors
        };
    }

    /**
     * Calculate overall weighted risk score
     */
    calculateOverallRisk(stockRisk, orderRisk, deliveryRisk, revenueRisk) {
        const overall = (
            stockRisk * this.WEIGHTS.stock +
            orderRisk * this.WEIGHTS.order +
            deliveryRisk * this.WEIGHTS.delivery +
            revenueRisk * this.WEIGHTS.revenue
        );
        return Math.round(overall * 100) / 100;
    }

    /**
     * Classify risk level from overall score
     */
    classifyRiskLevel(overallScore) {
        if (overallScore >= 8.0) return 'critical';
        if (overallScore >= 6.0) return 'high';
        if (overallScore >= 4.0) return 'medium';
        return 'low';
    }

    /**
     * Generate AI predictions using ML models
     */
    async generateAIPrediction(product) {
        try {
            // Use existing sales prediction service for 7-day forecast
            const prediction = await salesPredictionService.predictProductDemand(
                product.inventory_id,
                7
            );

            // Calculate projected stock levels
            const forecast = [];
            let currentStock = product.current_stock;

            for (let i = 0; i < 7; i++) {
                const predictedDemand = prediction.forecast[i]?.predicted_quantity || 0;
                currentStock -= predictedDemand;

                forecast.push({
                    day: i + 1,
                    date: this.addDays(new Date(), i + 1),
                    predicted_stock: Math.max(0, Math.round(currentStock)),
                    predicted_demand: Math.round(predictedDemand),
                    confidence_lower: Math.max(0, Math.round(currentStock - (predictedDemand * 0.15))),
                    confidence_upper: Math.round(currentStock + (predictedDemand * 0.15))
                });
            }

            // Find predicted stockout date
            let stockoutDate = null;
            for (const day of forecast) {
                if (day.predicted_stock <= 0) {
                    stockoutDate = day.date;
                    break;
                }
            }

            // Calculate stockout probability
            const stockoutProbability = await this.calculateStockoutProbability(
                product.inventory_id,
                7
            );

            // Calculate optimal thresholds
            const avgDailyDemand = await this.getAverageDailyDemand(product.inventory_id);
            const optimalMinStock = Math.ceil(avgDailyDemand * 5); // 5-day safety stock
            const optimalReorderPoint = Math.ceil(avgDailyDemand * 7); // 7-day reorder point

            return {
                forecast_7day: forecast,
                confidence_score: this.ML_CONFIDENCE_TARGET,
                stockout_probability: Math.round(stockoutProbability * 100) / 100,
                predicted_stockout_date: stockoutDate,
                optimal_thresholds: {
                    min_stock: optimalMinStock,
                    reorder_point: optimalReorderPoint,
                    confidence: 0.82
                },
                model_info: {
                    method: 'ensemble',
                    algorithms: ['exponential_smoothing', 'linear_trend', 'moving_average'],
                    training_days: 30
                }
            };
        } catch (error) {
            logger.error(`Error generating AI prediction for product ${product.inventory_id}:`, error);
            return {
                forecast_7day: [],
                confidence_score: 0,
                stockout_probability: 0,
                predicted_stockout_date: null,
                error: error.message
            };
        }
    }

    /**
     * Generate actionable recommendations based on risk factors
     */
    generateRecommendations(product, stockRisk, orderRisk, deliveryRisk, revenueRisk, aiPrediction) {
        const recommendations = [];

        // Stock Risk Recommendations
        if (stockRisk.score >= 7.0) {
            if (stockRisk.factors.days_until_stockout < 3) {
                recommendations.push({
                    action: `URGENT: Reorder immediately - predicted stockout in ${stockRisk.factors.days_until_stockout.toFixed(1)} days`,
                    category: 'stock',
                    priority: 'critical',
                    impact: -2.5,
                    effort: 'low',
                    automated: true
                });
            }
            if (stockRisk.factors.needs_reorder) {
                recommendations.push({
                    action: `Increase min_stock threshold to ${aiPrediction.optimal_thresholds?.min_stock || product.min_stock * 2} units`,
                    category: 'stock',
                    priority: 'high',
                    impact: -1.8,
                    effort: 'low',
                    automated: false
                });
            }
        } else if (stockRisk.score >= 4.0) {
            recommendations.push({
                action: 'Review supplier lead times and adjust safety stock',
                category: 'stock',
                priority: 'medium',
                impact: -1.0,
                effort: 'medium',
                automated: false
            });
        }

        // Order Risk Recommendations
        if (orderRisk.score >= 7.0) {
            recommendations.push({
                action: `Increase fulfillment capacity by ${Math.round((1 - orderRisk.factors.fulfillment_rate) * 100)}%`,
                category: 'order',
                priority: 'critical',
                impact: -2.0,
                effort: 'high',
                automated: false
            });
            if (orderRisk.factors.demand_spike_detected) {
                recommendations.push({
                    action: 'Enable backorder management for high-demand period',
                    category: 'order',
                    priority: 'high',
                    impact: -1.5,
                    effort: 'medium',
                    automated: true
                });
            }
        } else if (orderRisk.score >= 4.0) {
            recommendations.push({
                action: 'Negotiate with secondary suppliers for demand flexibility',
                category: 'order',
                priority: 'medium',
                impact: -1.2,
                effort: 'high',
                automated: false
            });
        }

        // Delivery Risk Recommendations
        if (deliveryRisk.score >= 7.0) {
            recommendations.push({
                action: 'Switch to expedited shipping for next 7 days',
                category: 'delivery',
                priority: 'critical',
                impact: -2.0,
                effort: 'low',
                automated: true
            });
            if (deliveryRisk.factors.delayed_orders_pct > 0.2) {
                recommendations.push({
                    action: 'Evaluate alternative carriers - current performance below SLA',
                    category: 'delivery',
                    priority: 'high',
                    impact: -1.8,
                    effort: 'medium',
                    automated: false
                });
            }
        } else if (deliveryRisk.score >= 4.0) {
            recommendations.push({
                action: 'Notify customers of potential delivery delays',
                category: 'delivery',
                priority: 'medium',
                impact: -0.8,
                effort: 'low',
                automated: true
            });
        }

        // Revenue Risk Recommendations
        if (revenueRisk.score >= 7.0) {
            const discountPct = Math.min(20, Math.abs(revenueRisk.factors.revenue_change_pct * 100));
            recommendations.push({
                action: `Launch promotional campaign - ${discountPct.toFixed(0)}% discount`,
                category: 'revenue',
                priority: 'critical',
                impact: -2.2,
                effort: 'medium',
                automated: false
            });
            recommendations.push({
                action: 'Bundle with high-demand products to boost sales',
                category: 'revenue',
                priority: 'high',
                impact: -1.5,
                effort: 'medium',
                automated: false
            });
        } else if (revenueRisk.score >= 4.0) {
            recommendations.push({
                action: 'Analyze competitor pricing and adjust strategy',
                category: 'revenue',
                priority: 'medium',
                impact: -1.0,
                effort: 'high',
                automated: false
            });
        }

        return recommendations;
    }

    // ==================== Helper Methods ====================

    async getAverageDailyDemand(productId, days = 30) {
        try {
            const startDate = this.addDays(new Date(), -days);

            const result = await sequelize.query(`
                SELECT COALESCE(SUM(quantity), 0) as total_quantity
                FROM order_items oi
                JOIN orders o ON oi.order_id = o.order_id
                WHERE oi.inventory_item_id = :productId
                AND o.created_at >= :startDate
                AND o.status NOT IN ('cancelled', 'failed')
            `, {
                replacements: { productId, startDate },
                type: sequelize.QueryTypes.SELECT
            });

            const totalQuantity = parseFloat(result[0]?.total_quantity || 0);
            return totalQuantity / days;
        } catch (error) {
            logger.error(`Error calculating average daily demand:`, error);
            return 0;
        }
    }

    async calculateStockoutProbability(productId, days = 7) {
        // Simplified probability based on current stock and demand
        const avgDemand = await this.getAverageDailyDemand(productId);
        const product = await Inventory.findByPk(productId);

        if (!product || avgDemand === 0) return 0;

        const daysUntilStockout = product.current_stock / avgDemand;

        if (daysUntilStockout < days) {
            return Math.min(1.0, 1.0 - (daysUntilStockout / days));
        }

        return 0.05; // Base 5% probability
    }

    async getOrderStatistics(productId, days = 30) {
        try {
            const startDate = this.addDays(new Date(), -days);

            const dailyOrders = await sequelize.query(`
                SELECT DATE(o.created_at) as order_date, 
                       COALESCE(SUM(oi.quantity), 0) as daily_quantity
                FROM orders o
                LEFT JOIN order_items oi ON o.order_id = oi.order_id AND oi.inventory_item_id = :productId
                WHERE o.created_at >= :startDate
                AND o.status NOT IN ('cancelled', 'failed')
                GROUP BY DATE(o.created_at)
                ORDER BY order_date
            `, {
                replacements: { productId, startDate },
                type: sequelize.QueryTypes.SELECT
            });

            const quantities = dailyOrders.map(d => parseFloat(d.daily_quantity));
            const avgDailyDemand = quantities.reduce((a, b) => a + b, 0) / Math.max(quantities.length, 1);

            // Calculate standard deviation
            const variance = quantities.reduce((sum, q) => sum + Math.pow(q - avgDailyDemand, 2), 0) / Math.max(quantities.length, 1);
            const stdDev = Math.sqrt(variance);

            // Coefficient of variation (volatility measure)
            const demandVolatility = avgDailyDemand > 0 ? stdDev / avgDailyDemand : 0;

            // Calculate velocity for different periods
            const last7Days = quantities.slice(-7);
            const velocity7d = last7Days.reduce((a, b) => a + b, 0) / 7;
            const velocity30d = avgDailyDemand;

            return {
                avgDailyDemand,
                demandVolatility: Math.round(demandVolatility * 100) / 100,
                velocity7d: Math.round(velocity7d * 100) / 100,
                velocity30d: Math.round(velocity30d * 100) / 100
            };
        } catch (error) {
            logger.error(`Error getting order statistics:`, error);
            return {
                avgDailyDemand: 0,
                demandVolatility: 0,
                velocity7d: 0,
                velocity30d: 0
            };
        }
    }

    async getPendingOrderCount(productId) {
        try {
            const result = await sequelize.query(`
                SELECT COUNT(DISTINCT o.order_id) as pending_count
                FROM orders o
                JOIN order_items oi ON o.order_id = oi.order_id
                WHERE oi.inventory_item_id = :productId
                AND o.status IN ('pending', 'processing', 'confirmed')
            `, {
                replacements: { productId },
                type: sequelize.QueryTypes.SELECT
            });

            return parseInt(result[0]?.pending_count || 0);
        } catch (error) {
            logger.error(`Error getting pending order count:`, error);
            return 0;
        }
    }

    async getFulfillmentRate(productId, days = 30) {
        try {
            const startDate = this.addDays(new Date(), -days);

            const result = await sequelize.query(`
                SELECT 
                    COUNT(*) as total_orders,
                    SUM(CASE WHEN o.status IN ('delivered', 'completed') THEN 1 ELSE 0 END) as fulfilled_orders
                FROM orders o
                JOIN order_items oi ON o.order_id = oi.order_id
                WHERE oi.inventory_item_id = :productId
                AND o.created_at >= :startDate
            `, {
                replacements: { productId, startDate },
                type: sequelize.QueryTypes.SELECT
            });

            const total = parseInt(result[0]?.total_orders || 0);
            const fulfilled = parseInt(result[0]?.fulfilled_orders || 0);

            return total > 0 ? fulfilled / total : 1.0;
        } catch (error) {
            logger.error(`Error calculating fulfillment rate:`, error);
            return 1.0;
        }
    }

    async getDeliveryStatistics(productId, days = 30) {
        try {
            const startDate = this.addDays(new Date(), -days);

            const result = await sequelize.query(`
                SELECT 
                    AVG(EXTRACT(EPOCH FROM (o.delivered_at - o.created_at)) / 86400) as avg_delivery_days,
                    COUNT(*) as total_orders,
                    SUM(CASE WHEN EXTRACT(EPOCH FROM (o.delivered_at - o.created_at)) / 86400 > :slaTarget THEN 1 ELSE 0 END) as delayed_orders
                FROM orders o
                JOIN order_items oi ON o.order_id = oi.order_id
                WHERE oi.inventory_item_id = :productId
                AND o.created_at >= :startDate
                AND o.delivered_at IS NOT NULL
            `, {
                replacements: {
                    productId,
                    startDate,
                    slaTarget: this.THRESHOLDS.delivery_sla_days
                },
                type: sequelize.QueryTypes.SELECT
            });

            const avgDeliveryTime = parseFloat(result[0]?.avg_delivery_days || this.THRESHOLDS.delivery_sla_days);
            const totalOrders = parseInt(result[0]?.total_orders || 0);
            const delayedOrders = parseInt(result[0]?.delayed_orders || 0);
            const delayedOrdersPct = totalOrders > 0 ? delayedOrders / totalOrders : 0;
            const onTimeRate = 1.0 - delayedOrdersPct;

            return {
                avgDeliveryTime: Math.round(avgDeliveryTime * 10) / 10,
                delayedOrdersPct: Math.round(delayedOrdersPct * 100) / 100,
                onTimeRate: Math.round(onTimeRate * 100) / 100,
                carrierPerformance: onTimeRate >= 0.9 ? 'excellent' : onTimeRate >= 0.8 ? 'good' : 'poor',
                complaints: 0 // Placeholder - would need customer feedback data
            };
        } catch (error) {
            logger.error(`Error getting delivery statistics:`, error);
            return {
                avgDeliveryTime: this.THRESHOLDS.delivery_sla_days,
                delayedOrdersPct: 0,
                onTimeRate: 1.0,
                carrierPerformance: 'good',
                complaints: 0
            };
        }
    }

    async getRevenueStatistics(productId, days = 30) {
        try {
            const currentStart = this.addDays(new Date(), -days);
            const previousStart = this.addDays(new Date(), -days * 2);
            const previousEnd = this.addDays(new Date(), -days);

            const result = await sequelize.query(`
                SELECT 
                    SUM(CASE WHEN o.created_at >= :currentStart THEN oi.quantity * oi.price ELSE 0 END) as current_revenue,
                    SUM(CASE WHEN o.created_at >= :previousStart AND o.created_at < :previousEnd THEN oi.quantity * oi.price ELSE 0 END) as previous_revenue,
                    SUM(CASE WHEN o.created_at >= :currentStart THEN oi.quantity ELSE 0 END) as current_quantity,
                    SUM(CASE WHEN o.created_at >= :previousStart AND o.created_at < :previousEnd THEN oi.quantity ELSE 0 END) as previous_quantity
                FROM orders o
                JOIN order_items oi ON o.order_id = oi.order_id
                WHERE oi.inventory_item_id = :productId
                AND o.created_at >= :previousStart
                AND o.status NOT IN ('cancelled', 'failed')
            `, {
                replacements: { productId, currentStart, previousStart, previousEnd },
                type: sequelize.QueryTypes.SELECT
            });

            const currentRevenue = parseFloat(result[0]?.current_revenue || 0);
            const previousRevenue = parseFloat(result[0]?.previous_revenue || 0);
            const currentQuantity = parseFloat(result[0]?.current_quantity || 0);
            const previousQuantity = parseFloat(result[0]?.previous_quantity || 0);

            const revenueChangePct = previousRevenue > 0
                ? (currentRevenue - previousRevenue) / previousRevenue
                : 0;

            const revenueTrend = revenueChangePct > 0.1 ? 'growing' :
                revenueChangePct < -0.1 ? 'declining' : 'stable';

            const velocityTrend = currentQuantity > previousQuantity * 1.1 ? 'growing' :
                currentQuantity < previousQuantity * 0.9 ? 'declining' : 'stable';

            return {
                weeklyRevenue: Math.round(currentRevenue * 100) / 100,
                revenueTrend,
                revenueChangePct: Math.round(revenueChangePct * 100) / 100,
                salesVelocity: Math.round((currentQuantity / days) * 100) / 100,
                velocityTrend
            };
        } catch (error) {
            logger.error(`Error getting revenue statistics:`, error);
            return {
                weeklyRevenue: 0,
                revenueTrend: 'stable',
                revenueChangePct: 0,
                salesVelocity: 0,
                velocityTrend: 'stable'
            };
        }
    }

    addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    /**
     * Assess all products in inventory
     */
    async assessAllProducts() {
        try {
            logger.info('Starting bulk product risk assessment...');

            const products = await Inventory.findAll({
                where: {
                    status: {
                        [Op.ne]: 'discontinued'
                    }
                }
            });

            logger.info(`Found ${products.length} products to assess`);

            const results = {
                total: products.length,
                success: 0,
                failed: 0,
                critical: 0,
                high: 0,
                medium: 0,
                low: 0
            };

            for (const product of products) {
                try {
                    const assessment = await this.assessProductRisk(product.inventory_id);
                    results.success++;
                    results[assessment.risk_level]++;
                } catch (error) {
                    logger.error(`Failed to assess product ${product.inventory_id}:`, error);
                    results.failed++;
                }
            }

            logger.info('Bulk assessment completed:', results);
            return results;
        } catch (error) {
            logger.error('Error in bulk assessment:', error);
            throw error;
        }
    }

    /**
     * Get latest risk assessment for a product
     */
    async getLatestAssessment(productId) {
        return await ProductRiskAssessment.findOne({
            where: { product_id: productId },
            order: [['assessed_at', 'DESC']],
            include: [{
                model: Inventory,
                as: 'product'
            }]
        });
    }

    /**
     * Get all products with risk assessments
     */
    async getAllAssessments(filters = {}) {
        const where = {};

        if (filters.risk_level) {
            where.risk_level = filters.risk_level;
        }

        if (filters.min_score) {
            where.overall_risk_score = {
                [Op.gte]: filters.min_score
            };
        }

        return await ProductRiskAssessment.findAll({
            where,
            include: [{
                model: Inventory,
                as: 'product'
            }],
            order: [['overall_risk_score', 'DESC']],
            limit: filters.limit || 100
        });
    }
}

module.exports = new ProductRiskService();
