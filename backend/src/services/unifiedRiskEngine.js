/**
 * Unified Risk Engine
 * The central orchestrator that continuously polls external APIs, evaluates system state,
 * synthesizes unified risk via AI, and triggers events on the Bus.
 */
const { Order, Inventory, Employee } = require('../models');
const googleMapsService = require('./googleMapsService');
const openWeatherService = require('./openWeatherService');
const marketDataService = require('./marketDataService');
const aiRiskSynthesis = require('./aiRiskSynthesis');
const eventBus = require('./operationsEventBus');

class UnifiedRiskEngine {
    constructor() {
        this.isRunning = false;
        this.pollingInterval = null;
        this.lastSynthesis = null;
    }

    startEngine(intervalMs = 60000) {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log('[RiskEngine] Unified Risk Engine Started.');

        // Initial run
        this.evaluateSystemRisk();

        // Polling cycle
        this.pollingInterval = setInterval(() => {
            this.evaluateSystemRisk();
        }, intervalMs); // Default every 1 minute
    }

    stopEngine() {
        if (this.pollingInterval) clearInterval(this.pollingInterval);
        this.isRunning = false;
        console.log('[RiskEngine] Unified Risk Engine Stopped.');
    }

    async evaluateSystemRisk() {
        try {
            console.log('[RiskEngine] Polling external telemetry...');

            // In a real scenario, these would loop over active delivery routes
            // For the Command Center overview, we do a macro-level check

            // 1. Fetch External Vectors concurrently
            const [traffic, weather, economic, activeOpsCount] = await Promise.all([
                googleMapsService.getTrafficRisk('Warehouse A', 'City Center Hub'),
                openWeatherService.getWeatherRisk('Chennai,IN'),
                marketDataService.getEconomicRisk(),
                this._getActiveOperationsCount()
            ]);

            // 2. AI Synthesis
            const synthesis = await aiRiskSynthesis.synthesizeRisks(traffic, weather, economic, activeOpsCount);
            this.lastSynthesis = {
                timestamp: new Date(),
                traffic,
                weather,
                economic,
                synthesis
            };

            // 3. Process Playbook & Trigger Event Bus Mitigations
            this._executePlaybook(synthesis.mitigationPlaybook, traffic, weather, economic);

            // 4. Update Frontend UI directly
            eventBus.broadcastToClients('ENGINE_SYNTHESIS', this.lastSynthesis);

        } catch (error) {
            console.error('[RiskEngine] Evaluation Cycle Error:', error);
        }
    }

    async _getActiveOperationsCount() {
        try {
            const activeOrders = await Order.count({ where: { status: 'pending' } });
            return activeOrders || 150; // default if DB empty
        } catch {
            return 150;
        }
    }

    _executePlaybook(playbook, traffic, weather, economic) {
        if (!playbook || !Array.isArray(playbook)) return;

        // Auto-triggering Event Bus based on detected external signals
        if (weather.riskLevel === 'CRITICAL' || weather.riskLevel === 'HIGH') {
            eventBus.emit('weather:storm_alert', { location: weather.location, severity: weather.riskLevel });
        }

        if (traffic.riskLevel === 'CRITICAL' || traffic.riskLevel === 'HIGH') {
            eventBus.emit('traffic:major_congestion', { affectedArea: traffic.destination, details: traffic.incident });
        }

        if (economic.riskLevel === 'CRITICAL' || economic.riskLevel === 'HIGH') {
            eventBus.emit('inventory:critical_low', { sku: 'High-Demand Electronics/Semiconductors' });
        }

        // Send explicit playbook recommendations to the UI
        playbook.forEach(action => {
            if (action.priority === 'high') {
                eventBus.broadcastToClients('PLAYBOOK_ACTION', action);
            }
        });
    }

    getLastState() {
        return this.lastSynthesis;
    }
}

// Export singleton instance
const riskEngine = new UnifiedRiskEngine();
module.exports = riskEngine;
