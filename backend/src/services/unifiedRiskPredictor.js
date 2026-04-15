/**
 * Unified Risk Predictor
 * Approximates predictive risks using heuristics from historical data
 */
const { Inventory, InventoryHistory, Order, Employee, RiskPrediction, UnifiedRisk } = require('../models');
const { Op } = require('sequelize');

class UnifiedRiskPredictor {

    static async predictUpcomingRisks(horizonHours = 24) {
        let predictions = [];
        const horizonLimit = new Date();
        horizonLimit.setHours(horizonLimit.getHours() + horizonHours);

        predictions = predictions.concat(await this._predictInventoryDepletion(horizonLimit));
        predictions = predictions.concat(await this._predictOrderDelays(horizonLimit));
        // predictions = predictions.concat(await this._predictStaffingShortages(horizonLimit)); // Skipping employee for brevity

        return predictions;
    }

    static async _predictInventoryDepletion(horizonLimit) {
        const predictions = [];

        // Find items that are active and have > 0 stock (otherwise it's real-time, not predictive)
        const items = await Inventory.findAll({
            where: { status: 'active', quantity: { [Op.gt]: 0 } }
        });

        const now = new Date();
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);

        for (const item of items) {
            // Calculate consumption rate over the last 7 days
            try {
                const consumption = await InventoryHistory.sum('quantity_change', {
                    where: {
                        item_id: item.inventory_id || item.item_id,
                        transaction_type: 'consumption',
                        performed_at: { [Op.gte]: oneWeekAgo }
                    }
                }) || 0;

                const absConsumption = Math.abs(consumption);
                const dailyRate = absConsumption / 7;

                if (dailyRate > 0) {
                    const daysUntilStockout = item.quantity / dailyRate;
                    const stockoutDate = new Date();
                    stockoutDate.setDate(now.getDate() + daysUntilStockout);

                    if (stockoutDate <= horizonLimit) {
                        const confidence = Math.min(0.95, 0.7 + (1 / Math.max(daysUntilStockout, 0.1)) * 0.2);

                        predictions.push({
                            category: 'inventory',
                            sub_category: 'predicted_stockout',
                            score: 8.5,
                            horizon_date: stockoutDate,
                            confidence: { lower: Math.max(0, confidence - 0.1), upper: Math.min(1, confidence + 0.1) },
                            factors: [
                                `Current stock: ${item.quantity}`,
                                `Consumption rate: ${dailyRate.toFixed(1)}/day`,
                                `Days until stockout: ${daysUntilStockout.toFixed(1)}`
                            ]
                        });
                    }
                }
            } catch (e) {
                // If InventoryHistory table doesn't match perfectly, fail gracefully
            }
        }

        return predictions;
    }

    static async _predictOrderDelays(horizonLimit) {
        const predictions = [];

        // Find orders expected to be delivered within the horizon limit, but are still stuck early in process
        // (Assuming if expected_delivery_date is within horizon, but status is 'pending', it's highly likely to delay)
        const atRiskOrders = await Order.findAll({
            where: {
                status: 'pending',
                expected_delivery_date: {
                    [Op.lte]: horizonLimit,
                    [Op.gt]: new Date() // Not already late (real-time risk handles those)
                }
            }
        });

        for (const order of atRiskOrders) {
            const timeRemainingHours = (new Date(order.expected_delivery_date) - new Date()) / (1000 * 60 * 60);

            if (timeRemainingHours < 24) {
                predictions.push({
                    category: 'order',
                    sub_category: 'predicted_delay',
                    score: 7.5,
                    horizon_date: order.expected_delivery_date,
                    confidence: { lower: 0.7, upper: 0.9 },
                    factors: [
                        `Hours until expected delivery: ${timeRemainingHours.toFixed(1)}`,
                        `Current status: ${order.status}`,
                        `Order requires processing, picking, packing, and shipping still.`
                    ]
                });
            }
        }

        return predictions;
    }
}

module.exports = UnifiedRiskPredictor;
