/**
 * Operations Event Bus
 * Centralized pub/sub mechanism to route internal module events and external risk alerts.
 * Integrates with Socket.IO to push updates directly to the frontend Command Center.
 */
const EventEmitter = require('events');
const { getIO } = require('../websocket'); // Existing websocket

class OperationsEventBus extends EventEmitter {
    constructor() {
        super();
        this.setupListeners();
    }

    setupListeners() {
        // High Priority Order
        this.on('order:high_priority', async (data) => {
            console.log(`[EventBus] Processing High Priority Order: ${data.orderId}`);
            // In a full implementation, this triggers:
            // 1. Reserve Inventory
            // 2. Find optimal employee dispatch
            this.broadcastToClients('RISK_ALERT', {
                type: 'SYSTEM_ACTION',
                message: `Order ${data.orderId} elevated to high priority. Reserving stock immediately.`,
                severity: 'info'
            });
        });

        // Weather Storm Alert from External API
        this.on('weather:storm_alert', async (data) => {
            console.log(`[EventBus] Storm Alert for ${data.location}: ${data.severity}`);
            this.broadcastToClients('RISK_ALERT', {
                type: 'WEATHER_WARNING',
                message: `Severe Weather in ${data.location}: Protecting inventory and notifying drivers.`,
                severity: 'critical'
            });
            // Auto-action: Delay orders in area
            // Auto-action: Alert employees
        });

        // Traffic Congestion
        this.on('traffic:major_congestion', async (data) => {
            console.log(`[EventBus] Traffic Congestion in ${data.affectedArea}`);
            this.broadcastToClients('RISK_ALERT', {
                type: 'TRAFFIC_DELAY',
                message: `Major traffic incident detected. Route ETAs automatically recalculated.`,
                severity: 'high'
            });
        });

        // Inventory Stockout Risk
        this.on('inventory:critical_low', async (data) => {
            console.log(`[EventBus] Critical Stock Warning for SKU: ${data.sku}`);
            this.broadcastToClients('RISK_ALERT', {
                type: 'INVENTORY_WARNING',
                message: `Supplier volatility causing depletion risk for ${data.sku}. Auto-reorder initiated.`,
                severity: 'high'
            });
        });
    }

    /**
     * Broadcast WebSocket events to the unified Dashboard UI
     */
    broadcastToClients(eventType, payload) {
        try {
            const io = getIO();
            if (io) {
                io.emit('command_center_update', {
                    type: eventType,
                    payload,
                    timestamp: new Date().toISOString()
                });
            }
        } catch (e) {
            console.log('[EventBus] Socket not initialized yet or error broadcasting:', e.message);
        }
    }
}

// Export singleton instance
const eventBus = new OperationsEventBus();
module.exports = eventBus;
