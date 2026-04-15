/**
 * Unified Risk Collectors
 * Collects real-time risks from inventory, orders, and employees
 */
const { InventoryAsset, Order, Employee } = require('../models');
const { Op } = require('sequelize');

class RiskCollectorManager {
    static async collectAll() {
        let allRisks = [];
        try {
            const inventoryRisks = await InventoryRiskCollector.collect();
            allRisks = allRisks.concat(inventoryRisks);
        } catch (e) {
            console.error('Error collecting inventory risks:', e);
        }

        try {
            const orderRisks = await OrderRiskCollector.collect();
            allRisks = allRisks.concat(orderRisks);
        } catch (e) {
            console.error('Error collecting order risks:', e);
        }

        try {
            const employeeRisks = await EmployeeRiskCollector.collect();
            allRisks = allRisks.concat(employeeRisks);
        } catch (e) {
            console.error('Error collecting employee risks:', e);
        }

        return allRisks;
    }
}

class InventoryRiskCollector {
    static async collect() {
        const risks = [];

        // Find items where current_stock is below critical_threshold
        const lowStockItems = await InventoryAsset.findAll({
            where: {
                current_stock: {
                    [Op.lte]: require('sequelize').literal('"critical_threshold"')
                },
                status: 'Active'
            }
        });

        for (const item of lowStockItems) {
            let severity = 'medium';
            let impact_score = 6;

            if (item.current_stock === 0) {
                severity = 'critical';
                impact_score = 9;
            } else if (item.current_stock <= (item.critical_threshold * 0.5)) {
                severity = 'high';
                impact_score = 8;
            }

            risks.push({
                category: 'inventory',
                sub_category: 'low_stock',
                severity,
                source_module: 'inventory',
                source_entity_id: item.id || item.sku,
                source_entity_type: 'inventory_item',
                title: `Low Stock: ${item.asset_name || 'Unknown Item'}`,
                description: `Only ${item.current_stock} units remaining (threshold: ${item.critical_threshold})`,
                probability: 0.95,
                impact_score,
                warehouse_location: item.depot,
                ai_recommendations: [
                    {
                        action: `Expedite reorder of ${item.critical_threshold * 2} units`,
                        confidence: 0.92,
                        auto_executable: false
                    }
                ]
            });
        }

        return risks;
    }
}

class OrderRiskCollector {
    static async collect() {
        const risks = [];
        const now = new Date();

        // Find delayed orders
        const delayedOrders = await Order.findAll({
            where: {
                status: {
                    [Op.in]: ['pending', 'processing', 'picked', 'packed']
                },
                expected_delivery_date: {
                    [Op.lt]: now
                }
            }
        });

        for (const order of delayedOrders) {
            const daysDelayed = Math.floor((now - new Date(order.expected_delivery_date)) / (1000 * 60 * 60 * 24)) || 1;
            const severity = daysDelayed > 2 ? 'high' : 'medium';

            risks.push({
                category: 'order',
                sub_category: 'delivery_delay',
                severity,
                source_module: 'orders',
                source_entity_id: order.order_id,
                source_entity_type: 'order',
                title: `Order Delayed: ${order.order_number}`,
                description: `Order is ${daysDelayed} days past expected delivery date`,
                probability: 1.0,
                impact_score: 7,
                ai_recommendations: [
                    {
                        action: 'Expedite shipping and notify customer',
                        confidence: 0.90,
                        auto_executable: true
                    }
                ]
            });
        }

        // Fraud risk - using the ai_risk_score if available
        const highRiskOrders = await Order.findAll({
            where: {
                ai_risk_score: {
                    [Op.gt]: 70
                },
                status: 'pending' // Only alert on new/pending orders
            }
        });

        for (const order of highRiskOrders) {
            risks.push({
                category: 'order',
                sub_category: 'fraud_risk',
                severity: order.ai_risk_score >= 90 ? 'critical' : 'high',
                source_module: 'orders',
                source_entity_id: order.order_id,
                source_entity_type: 'order',
                title: `High Risk Order: ${order.order_number}`,
                description: `Suspicious order detected with AI score ${order.ai_risk_score}/100.`,
                probability: order.ai_risk_score / 100,
                impact_score: 8,
                ai_recommendations: [
                    {
                        action: 'Hold order for manual security review',
                        confidence: 0.88,
                        auto_executable: true
                    }
                ]
            });
        }

        return risks;
    }
}

class EmployeeRiskCollector {
    static async collect() {
        const risks = [];

        // If employee has a burnout metric (assuming we added it inside the AGI employee module phase)
        try {
            const highBurnoutEmployees = await Employee.findAll({
                where: {
                    burnout_risk: {
                        [Op.gt]: 0.7
                    },
                    status: 'active'
                }
            });

            for (const emp of highBurnoutEmployees) {
                risks.push({
                    category: 'employee',
                    sub_category: 'burnout_risk',
                    severity: emp.burnout_risk > 0.85 ? 'high' : 'medium',
                    source_module: 'employees',
                    source_entity_id: emp.employee_id,
                    source_entity_type: 'employee',
                    title: `Burnout Risk: ${emp.first_name} ${emp.last_name}`,
                    description: `Burnout probability calculated at ${(emp.burnout_risk * 100).toFixed(0)}%. Recent excessive overtime detected.`,
                    probability: emp.burnout_risk,
                    impact_score: 6,
                    department: emp.department,
                    ai_recommendations: [
                        {
                            action: 'Schedule wellness check-in and redistribute workload',
                            confidence: 0.85,
                            auto_executable: false
                        }
                    ]
                });
            }
        } catch (e) {
            // Employee schema might not have burnout_risk, fail gracefully
            console.log("burnout_risk column might not exist yet, skipping employee risks");
        }

        return risks;
    }
}

module.exports = {
    RiskCollectorManager,
    InventoryRiskCollector,
    OrderRiskCollector,
    EmployeeRiskCollector
};
