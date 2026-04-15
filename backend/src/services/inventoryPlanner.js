const { Inventory, Order, sequelize } = require('../models');
const { Op } = require('sequelize');
const salesPrediction = require('./salesPrediction');
const logger = require('../utils/logger');

/**
 * Inventory Planning Service
 * Integrates ML predictions with inventory management
 * Implements EOQ (Economic Order Quantity) and safety stock calculations
 */

class InventoryPlannerService {
    constructor() {
        // Default parameters (can be configured per product)
        this.defaultLeadTimeDays = 7;
        this.defaultServiceLevel = 0.95; // 95% service level
        this.defaultOrderCost = 50; // Cost per order
        this.defaultHoldingCostPercent = 0.20; // 20% of item cost per year
    }

    /**
     * Calculate reorder point for a product
     * Reorder Point = (Average Daily Demand × Lead Time) + Safety Stock
     */
    async calculateReorderPoint(productId, leadTimeDays = null) {
        try {
            const product = await Inventory.findByPk(productId);
            if (!product) {
                throw new Error(`Product ${productId} not found`);
            }

            leadTimeDays = leadTimeDays || this.defaultLeadTimeDays;

            // Get average daily demand from predictions
            const prediction = await salesPrediction.predictProductDemand(productId, 30);

            if (!prediction.predictions || prediction.predictions.length === 0) {
                // Fall back to historical average
                const historicalData = await salesPrediction.collectHistoricalData(productId, 30);
                const avgDemand = historicalData.reduce((sum, d) => sum + parseFloat(d.quantity || 0), 0) / historicalData.length;

                const safetyStock = this.calculateSafetyStock(avgDemand, 0, leadTimeDays);
                const reorderPoint = (avgDemand * leadTimeDays) + safetyStock;

                return {
                    product_id: productId,
                    reorder_point: parseFloat(reorderPoint.toFixed(2)),
                    average_daily_demand: parseFloat(avgDemand.toFixed(2)),
                    lead_time_days: leadTimeDays,
                    safety_stock: parseFloat(safetyStock.toFixed(2)),
                    confidence: 50 // Low confidence without predictions
                };
            }

            const avgDailyDemand = prediction.predictions.reduce((sum, p) =>
                sum + p.predicted_quantity, 0
            ) / prediction.predictions.length;

            // Calculate demand variability (standard deviation)
            const demandStdDev = this.calculateStandardDeviation(
                prediction.predictions.map(p => p.predicted_quantity)
            );

            const safetyStock = this.calculateSafetyStock(avgDailyDemand, demandStdDev, leadTimeDays);
            const reorderPoint = (avgDailyDemand * leadTimeDays) + safetyStock;

            return {
                product_id: productId,
                reorder_point: parseFloat(reorderPoint.toFixed(2)),
                average_daily_demand: parseFloat(avgDailyDemand.toFixed(2)),
                lead_time_days: leadTimeDays,
                safety_stock: parseFloat(safetyStock.toFixed(2)),
                demand_std_dev: parseFloat(demandStdDev.toFixed(2)),
                confidence: prediction.confidence
            };
        } catch (error) {
            logger.error(`Error calculating reorder point for ${productId}:`, error);
            throw error;
        }
    }

    /**
     * Calculate safety stock
     * Safety Stock = Z-score × σ_demand × √lead_time
     */
    calculateSafetyStock(avgDemand, stdDev, leadTimeDays) {
        // Z-score for 95% service level = 1.65
        const zScore = 1.65;

        // If no std dev provided, use 30% of average as estimate
        const demandStdDev = stdDev || (avgDemand * 0.3);

        const safetyStock = zScore * demandStdDev * Math.sqrt(leadTimeDays);
        return Math.max(0, safetyStock);
    }

    /**
     * Calculate standard deviation
     */
    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    /**
     * Calculate reorder quantity using Economic Order Quantity (EOQ)
     * EOQ = √((2 × Annual Demand × Order Cost) / Holding Cost)
     */
    async calculateReorderQuantity(productId, leadTimeDays = null) {
        try {
            const product = await Inventory.findByPk(productId);
            if (!product) {
                throw new Error(`Product ${productId} not found`);
            }

            // Get predicted demand
            const prediction = await salesPrediction.predictProductDemand(productId, 365);

            let annualDemand;
            if (prediction.predictions && prediction.predictions.length > 0) {
                const avgDailyDemand = prediction.predictions.slice(0, 30).reduce((sum, p) =>
                    sum + p.predicted_quantity, 0
                ) / Math.min(30, prediction.predictions.length);
                annualDemand = avgDailyDemand * 365;
            } else {
                // Fall back to historical
                const historicalData = await salesPrediction.collectHistoricalData(productId, 30);
                const avgDemand = historicalData.reduce((sum, d) => sum + parseFloat(d.quantity || 0), 0) / historicalData.length;
                annualDemand = avgDemand * 365;
            }

            // Calculate EOQ
            const orderCost = this.defaultOrderCost;
            const unitCost = product.cost || product.price || 10; // Use cost, fallback to price
            const holdingCost = unitCost * this.defaultHoldingCostPercent;

            const eoq = Math.sqrt((2 * annualDemand * orderCost) / holdingCost);

            // Cap by max storage capacity if available
            const maxCapacity = product.max_storage_capacity || Infinity;
            const optimalQuantity = Math.min(eoq, maxCapacity);

            return {
                product_id: productId,
                reorder_quantity: parseFloat(optimalQuantity.toFixed(2)),
                eoq: parseFloat(eoq.toFixed(2)),
                annual_demand: parseFloat(annualDemand.toFixed(2)),
                order_cost: orderCost,
                holding_cost: parseFloat(holdingCost.toFixed(2)),
                capped_by_capacity: eoq > maxCapacity
            };
        } catch (error) {
            logger.error(`Error calculating reorder quantity for ${productId}:`, error);
            throw error;
        }
    }

    /**
     * Generate reorder recommendations
     */
    async generateReorderRecommendations() {
        try {
            const products = await Inventory.findAll({
                where: {
                    status: {
                        [Op.in]: ['In Stock', 'Low Stock']
                    }
                }
            });

            const recommendations = [];

            for (const product of products) {
                try {
                    const reorderPoint = await this.calculateReorderPoint(product.inventory_id);

                    // Check if current stock is below reorder point
                    if (product.current_stock <= reorderPoint.reorder_point) {
                        const reorderQty = await this.calculateReorderQuantity(product.inventory_id);

                        // Calculate urgency
                        const daysUntilStockout = reorderPoint.average_daily_demand > 0
                            ? product.current_stock / reorderPoint.average_daily_demand
                            : Infinity;

                        let urgency = 'low';
                        if (daysUntilStockout < 3) urgency = 'critical';
                        else if (daysUntilStockout < 7) urgency = 'high';
                        else if (daysUntilStockout < 14) urgency = 'medium';

                        recommendations.push({
                            product_id: product.inventory_id,
                            product_name: product.product_name,
                            sku: product.sku,
                            current_stock: product.current_stock,
                            reorder_point: reorderPoint.reorder_point,
                            recommended_quantity: reorderQty.reorder_quantity,
                            urgency,
                            days_until_stockout: parseFloat(daysUntilStockout.toFixed(1)),
                            confidence: reorderPoint.confidence,
                            estimated_cost: parseFloat((reorderQty.reorder_quantity * (product.cost || product.price || 0)).toFixed(2)),
                            is_advisory: true, // Always advisory for safety
                            reason: this.generateReorderReason(product, reorderPoint, daysUntilStockout)
                        });
                    }
                } catch (error) {
                    logger.warn(`Skipping product ${product.inventory_id} due to error:`, error.message);
                }
            }

            // Sort by urgency and days until stockout
            const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            recommendations.sort((a, b) => {
                if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
                    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
                }
                return a.days_until_stockout - b.days_until_stockout;
            });

            return recommendations;
        } catch (error) {
            logger.error('Error generating reorder recommendations:', error);
            throw error;
        }
    }

    /**
     * Generate human-readable reason for reorder
     */
    generateReorderReason(product, reorderPoint, daysUntilStockout) {
        const reasons = [];

        if (product.current_stock <= product.min_stock) {
            reasons.push('Below minimum stock level');
        }

        if (daysUntilStockout < 7) {
            reasons.push(`Only ${daysUntilStockout.toFixed(1)} days of stock remaining`);
        }

        if (reorderPoint.average_daily_demand > product.current_stock) {
            reasons.push('Daily demand exceeds current stock');
        }

        return reasons.length > 0 ? reasons.join('; ') : 'Stock below reorder point';
    }

    /**
     * Optimize stock levels based on predictions
     */
    async optimizeStockLevels(productId) {
        try {
            const product = await Inventory.findByPk(productId);
            if (!product) {
                throw new Error(`Product ${productId} not found`);
            }

            const reorderPoint = await this.calculateReorderPoint(productId);
            const reorderQty = await this.calculateReorderQuantity(productId);

            // Suggested min stock = reorder point
            // Suggested max stock = reorder point + reorder quantity
            const suggestedMinStock = Math.ceil(reorderPoint.reorder_point);
            const suggestedMaxStock = Math.ceil(reorderPoint.reorder_point + reorderQty.reorder_quantity);

            return {
                product_id: productId,
                current_min_stock: product.min_stock,
                current_max_stock: product.max_stock || null,
                suggested_min_stock: suggestedMinStock,
                suggested_max_stock: suggestedMaxStock,
                reorder_point: reorderPoint.reorder_point,
                reorder_quantity: reorderQty.reorder_quantity,
                confidence: reorderPoint.confidence,
                should_update: product.min_stock !== suggestedMinStock
            };
        } catch (error) {
            logger.error(`Error optimizing stock levels for ${productId}:`, error);
            throw error;
        }
    }
}

module.exports = new InventoryPlannerService();
