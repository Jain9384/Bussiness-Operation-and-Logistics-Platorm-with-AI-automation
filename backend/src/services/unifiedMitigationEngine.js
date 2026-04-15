/**
 * Unified Mitigation Engine
 * Generates and executes auto-mitigations using predefined playbooks
 */
const { Order, Inventory, Employee, UnifiedRisk, RiskMitigation } = require('../models');

class UnifiedMitigationEngine {

    /**
     * Generate risk recommendations based on category/severity
     */
    static generateRecommendations(risk) {
        const recommendations = [];
        const { category, sub_category, severity } = risk;

        switch (category) {
            case 'inventory':
                if (sub_category === 'low_stock') {
                    recommendations.push({
                        action: 'Expedite emergency reorder from primary supplier',
                        confidence: 0.95,
                        auto_executable: false // usually requires human approval for spend
                    });
                    if (severity === 'critical') {
                        recommendations.push({
                            action: 'Halt sales of item until restocked (Prevent backorders)',
                            confidence: 0.88,
                            auto_executable: true
                        });
                    }
                }
                break;

            case 'order':
                if (sub_category === 'delivery_delay') {
                    recommendations.push({
                        action: 'Upgrade shipping to next-day air and notify customer',
                        confidence: 0.92,
                        auto_executable: true
                    });
                } else if (sub_category === 'fraud_risk') {
                    recommendations.push({
                        action: 'Hold order and flag for manual security review',
                        confidence: 0.98,
                        auto_executable: true
                    });
                }
                break;

            case 'employee':
                if (sub_category === 'burnout_risk') {
                    recommendations.push({
                        action: 'Reassign next 2 overtime shifts and trigger wellness check-in',
                        confidence: 0.85,
                        auto_executable: false
                    });
                }
                break;

            case 'supply_chain':
                if (sub_category === 'weather_delay') {
                    recommendations.push({
                        action: 'Reroute inbound shipments to alternative regional warehouse',
                        confidence: 0.89,
                        auto_executable: true
                    });
                }
                break;
        }

        // Fallback
        if (recommendations.length === 0) {
            recommendations.push({
                action: 'Acknowledge risk and assign to department head',
                confidence: 0.70,
                auto_executable: true
            });
        }

        return recommendations;
    }

    /**
     * Execute a specific mitigation action
     */
    static async executeMitigation(mitigation) {
        const risk = await UnifiedRisk.findByPk(mitigation.risk_id);
        if (!risk) {
            return { success: false, reason: 'Risk not found' };
        }

        let success = true;
        let details = {};
        let resolved = false;

        try {
            // Very simple mocked executions
            if (mitigation.action_taken.includes('Hold order')) {
                // E.g., for fraud
                if (risk.source_entity_id && risk.source_entity_type === 'order') {
                    await Order.update({ status: 'on_hold' }, { where: { order_id: risk.source_entity_id } });
                    details = { previous_status: 'pending', new_status: 'on_hold', notes: 'Order halted for review' };
                }
            }
            else if (mitigation.action_taken.includes('Upgrade shipping')) {
                // E.g., for delayed orders
                if (risk.source_entity_id && risk.source_entity_type === 'order') {
                    await Order.update({ priority: 'high', expected_delivery_date: new Date(new Date().getTime() + 86400000) }, { where: { order_id: risk.source_entity_id } });
                    details = { action: 'shipping upgraded', notify_customer: true };
                    resolved = true;
                }
            }
            else if (mitigation.action_taken.includes('Halt sales')) {
                if (risk.source_entity_id && risk.source_entity_type === 'inventory_item') {
                    await Inventory.update({ status: 'inactive' }, { where: { inventory_id: risk.source_entity_id } });
                    details = { action: 'item marked inactive' };
                    resolved = true;
                }
            }
            // For other actions, we just record that they were "executed" in the system
            else {
                details = { notes: 'Action recorded and tasked to owner' };
            }

            return {
                success,
                details,
                resolved,
                actual_outcome: `Successfully executed: ${mitigation.action_taken}`
            };

        } catch (error) {
            console.error('Mitigation execution error:', error);
            return {
                success: false,
                reason: error.message
            };
        }
    }
}

module.exports = UnifiedMitigationEngine;
