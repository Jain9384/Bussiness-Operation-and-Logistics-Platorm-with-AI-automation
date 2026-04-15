const logger = require('../utils/logger');
const { models, sequelize } = require('../config/database');
const { Shipment, Tracking, Order, Employee, Vehicle } = models;
const { getIO } = require('../websocket');

/**
 * Enterprise Logistics Service - Refactored for UUID & 9-Module Schema
 */
class LogisticsService {

    /**
     * Create or Update Shipment for an Order
     */
    async updateShipment(orderUuid, updates = {}) {
        try {
            let shipment = await Shipment.findOne({ where: { order_id: orderUuid } });

            if (!shipment) {
                const order = await Order.findByPk(orderUuid);
                if (!order) {
                    logger.warn(`AGI: Order ${orderUuid} not found for shipment.`);
                    return null;
                }

                shipment = await Shipment.create({
                    order_id: orderUuid,
                    shipment_id: `SHP-${Date.now().toString().slice(-6)}`,
                    status: 'Scheduled',
                    origin: 'Main Depot',
                    destination: order.customer_name || 'Customer Site',
                    ...updates
                });
            } else {
                await shipment.update(updates);
            }

            // Emit real-time updates for the "LIVE DATA FEED" indicator on dashboard
            await this.broadcastUpdate(shipment.id, {
                status: shipment.status,
                location: shipment.current_location || shipment.origin,
                risk: shipment.risk_level || 'LOW'
            });

            return shipment;
        } catch (error) {
            logger.error('Logistics: Update shipment failed:', error);
            throw error;
        }
    }

    /**
     * Smart Anomaly Detection for shipments
     */
    detectAnomaly(shipment) {
        if (shipment.delay_days > 2 || shipment.status === 'DELAYED') return 'HIGH';
        if (shipment.delay_days > 0) return 'MEDIUM';
        return 'LOW';
    }

    /**
     * Get Integrated Logistics Data (Full SQL Overhaul - Unified Schema)
     */
    async getAllLogisticsData(filters = {}) {
        try {
            const { search, status, sort, dir } = filters;
            const filterVal = status ? status.toLowerCase() : 'all';

            // 1. Fetch unified dataset matching frontend keys
            const [data] = await sequelize.query(`
                SELECT 
                  shipment_id AS logistics_id,
                  COALESCE(order_id, 'TRK-' || shipment_id) AS tracking_id,
                  address AS origin,
                  address AS destination,
                  COALESCE(location, address) AS current_location,
                  operator AS driver_name,
                  vehicle_id,
                  speed,
                  speed AS weight,
                  eta,
                  status,
                  risk_level,
                  updated_at,
                  CASE 
                    WHEN delay_minutes > 0 THEN 'Delay detected: ' || delay_minutes || 'm'
                    ELSE 'Nominal telemetry path'
                  END AS intelligence_note
                FROM shipments
                WHERE 
                  ($1 = 'all' OR LOWER(status) = $1)
                ORDER BY created_at DESC;
            `, { bind: [filterVal] });

            // 2. Generate precise KPI metrics using Postgres Filter Aggregations
            const [kpiRes] = await sequelize.query(`
                SELECT 
                    (SELECT COUNT(*) FROM shipments WHERE LOWER(status) IN ('in_transit', 'in transit')) as "trackingRecords",
                    (SELECT COUNT(*) FROM risks WHERE module = 'LOGISTICS' OR module = 'ORDER') as "anomaliesFlagged",
                    (SELECT COUNT(DISTINCT vehicle_id) FROM shipments WHERE LOWER(status) IN ('in_transit', 'in transit')) as "fleetDeployment",
                    COALESCE(
                        (SELECT (COUNT(*) FILTER (WHERE LOWER(status)='delivered') * 100.0 / NULLIF(COUNT(*), 0))
                         FROM shipments), 100
                    ) as "supplyStability"
            `);

            const kpis = {
                trackingRecords: parseInt(kpiRes[0].trackingRecords || 0),
                anomaliesFlagged: parseInt(kpiRes[0].anomaliesFlagged || 0),
                fleetDeployment: parseInt(kpiRes[0].fleetDeployment || 0),
                supplyStability: parseFloat(kpiRes[0].supplyStability || 100).toFixed(0)
            };

            return { data, kpis };
        } catch (error) {
            logger.error('Logistics: Fetch all failed:', error);
            throw error;
        }
    }

    /**
     * Real-time update broadcast
     */
    async broadcastUpdate(shipmentId, updateData) {
        const io = getIO();
        if (io) {
            io.emit('logistics_update', {
                tracking_id: shipmentId,
                ...updateData,
                timestamp: new Date()
            });
        }
    }

    /**
     * Logistics Dashboard KPIs (Legacy method redirected to modern logic)
     */
    async getLogisticsKPIs() {
        const shipments = await Shipment.findAll();
        const vehicles = await Vehicle.findAll();
        return this.calculateKPIs(shipments, vehicles);
    }
}

module.exports = new LogisticsService();
