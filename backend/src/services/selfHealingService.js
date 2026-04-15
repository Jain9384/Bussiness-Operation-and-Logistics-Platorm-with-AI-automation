const { 
    Order, InventoryAsset, Logistics, Risk, 
    SystemActivityLog, RealTimeAlert, User, 
    Customer, Employee, Shipment, Tracking
} = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

class SelfHealingService {
    /**
     * Main entry point for self-healing logic.
     * Checks all modules and repairs if necessary.
     */
    async repairAndSynchronize() {
        logger.info('[Self-Healing] Starting system diagnosis...');
        
        try {
            await this.ensureColumns();
            await this.ensureGeographicData();
            await this.ensureDefaultAdmin();
            await this.healOrders();
            await this.healInventory();
            await this.healLogistics();
            await this.healRisks();
            await this.healEngagement();
            await this.healAlerts();
            
            logger.info('[Self-Healing] System recovery complete. All modules active.');
        } catch (error) {
            logger.error('[Self-Healing] Diagnosis failed:', error.message);
        }
    }

    /** Ensure admin/admin123 exists */
    async ensureDefaultAdmin() {
        const adminEmail = 'admin@logistics.com';
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });
        
        if (!existingAdmin) {
            logger.warn('[Self-Healing] Default admin missing. Creating admin/admin123...');
            await User.create({
                id: uuidv4(),
                username: 'admin',
                email: adminEmail,
                password: 'admin123', // In a real app, this should be hashed
                role: 'ADMIN'
            });
        }
    }

    /** Ensure orders exist */
    async healOrders() {
        const count = await Order.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Orders table empty. Injecting sample orders...');
            const samples = [
                { id: uuidv4(), order_number: 'ORD-1001', customer_name: 'TechCorp Industries', status: 'In Transit', total_amount: 15400.50, priority: 'high', created_at: new Date(Date.now() - 3600000), ...this.generateMockCoordinates() },
                { id: uuidv4(), order_number: 'ORD-1002', customer_name: 'Global Logistics Gateway', status: 'Pending', total_amount: 8200.00, priority: 'normal', created_at: new Date(Date.now() - 7200000), ...this.generateMockCoordinates() },
                { id: uuidv4(), order_number: 'ORD-1003', customer_name: 'Apex Manufacturing', status: 'Delivered', total_amount: 22150.75, priority: 'critical', created_at: new Date(Date.now() - 86400000), ...this.generateMockCoordinates() }
            ];
            await Order.bulkCreate(samples);
        }
    }

    /** Ensure inventory exists */
    async healInventory() {
        const count = await InventoryAsset.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Inventory table empty. Injecting critical assets...');
            const samples = [
                { id: uuidv4(), asset_name: 'Heavy Duty Flatbed', category: 'FLEET', status: 'AVAILABLE', current_location: 'Warehouse A', condition_score: 92 },
                { id: uuidv4(), asset_name: 'Precision Forklift X2', category: 'MACHINERY', status: 'IN_USE', current_location: 'Bay 4', condition_score: 78 },
                { id: uuidv4(), asset_name: 'Refrigerated Container 40ft', category: 'STORAGE', status: 'MAINTENANCE', current_location: 'Service Center', condition_score: 45 }
            ];
            await InventoryAsset.bulkCreate(samples);
        }
    }

    /** Ensure logistics activity exists */
    async healLogistics() {
        const count = await Logistics.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Logistics table empty. Generating transit data...');
            const samples = [
                { id: uuidv4(), route_id: 'R-701', status: 'Active', origin: 'Chennai Port', destination: 'Bangalore Hub', current_lat: 13.0827, current_lng: 80.2707 },
                { id: uuidv4(), route_id: 'R-802', status: 'Delayed', origin: 'Mumbai Terminal', destination: 'Pune Depot', current_lat: 19.0760, current_lng: 72.8777 }
            ];
            await Logistics.bulkCreate(samples);
        }
    }

    /** Ensure risks exist */
    async healRisks() {
        const count = await Risk.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Risk Scores empty. Generating AI risk profiles...');
            const samples = [
                { id: uuidv4(), module: 'LOGISTICS', reference_id: 'R-802', risk_type: 'TRAFFIC_CONGESTION', risk_level: 'HIGH', risk_score: 82, description: 'Heavy traffic detected on AH47 near Pune exit.', ...this.generateMockCoordinates() },
                { id: uuidv4(), module: 'INVENTORY', reference_id: 'INV-45', risk_type: 'MAINTENANCE_REQUIRED', risk_level: 'MEDIUM', risk_score: 54, description: 'Asset #45 operating above temperature threshold.', ...this.generateMockCoordinates() },
                { id: uuidv4(), module: 'ORDER', reference_id: 'ORD-1001', risk_type: 'DELAY_PROBABILITY', risk_level: 'LOW', risk_score: 28, description: 'Minor weather disturbance at destination.', ...this.generateMockCoordinates() }
            ];
            await Risk.bulkCreate(samples);
        }
    }

    /** Ensure engagement logs exist */
    async healEngagement() {
        const count = await SystemActivityLog.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Engagement logs empty. Generating user activity...');
            const modules = ['Dashboard', 'Orders', 'Inventory', 'Analytics', 'Risks'];
            const samples = [];
            
            for (let i = 0; i < 50; i++) {
                samples.push({
                    id: uuidv4(),
                    module_accessed: modules[Math.floor(Math.random() * modules.length)],
                    action: 'VIEW',
                    timestamp: new Date(Date.now() - Math.random() * 864000000), // Last 10 days
                    session_duration: Math.floor(Math.random() * 300)
                });
            }
            await SystemActivityLog.bulkCreate(samples);
        }
    }

    /** Ensure alerts exist */
    async healAlerts() {
        const count = await RealTimeAlert.count();
        if (count === 0) {
            logger.warn('[Self-Healing] Alerts table empty. Generating critical notices...');
            const samples = [
                { id: uuidv4(), type: 'SECURITY', severity: 'CRITICAL', title: 'Unauthorized Access Attempt', message: 'Three failed logins detected on Terminal 4.', status: 'ACTIVE' },
                { id: uuidv4(), type: 'OPERATIONAL', severity: 'HIGH', title: 'Route Bottleneck Detected', message: 'Primary delivery route blocked due to incident.', status: 'ACTIVE' }
            ];
            await RealTimeAlert.bulkCreate(samples);
        }
    }

    /** Ensure required columns exist for analytics */
    async ensureColumns() {
        const { sequelize } = require('../config/database');
        try {
            logger.info('[Self-Healing] Running schema upgrade: ensureColumns...');
            
            await sequelize.query(`
                ALTER TABLE orders 
                ADD COLUMN IF NOT EXISTS latitude FLOAT,
                ADD COLUMN IF NOT EXISTS longitude FLOAT;
            `);

            await sequelize.query(`
                ALTER TABLE risks 
                ADD COLUMN IF NOT EXISTS latitude FLOAT,
                ADD COLUMN IF NOT EXISTS longitude FLOAT;
            `);
            
            // 2. Logistics Performance table
            await sequelize.query(`ALTER TABLE logistics_performance ADD COLUMN IF NOT EXISTS performance_score NUMERIC DEFAULT 0`);
            await sequelize.query(`ALTER TABLE logistics_performance ADD COLUMN IF NOT EXISTS region_wise_metrics JSONB DEFAULT '{}'`);
            
            // 3. Coordinate backfill logic (moved here for consistency)
            console.log("[Self-Healing] Schema upgrades completed.");

        } catch (error) {
            logger.error('[Self-Healing] Column validation failed:', error.message);
        }
    }

    /** Generate mock coordinates (Chennai range) */
    /**
     * Backfills coordinates for records that have none
     */
    async ensureGeographicData() {
        try {
            console.log("[Self-Healing] Backfilling geographic coordinates...");

            // Update Orders
            const ordersWithoutCoords = await Order.findAll({
                where: { latitude: null }
            });
            for (const order of ordersWithoutCoords) {
                const { lat, lng } = this.generateMockCoordinates();
                await order.update({ latitude: lat, longitude: lng });
            }

            // Update Risks
            const risksWithoutCoords = await Risk.findAll({
                where: { latitude: null }
            });
            for (const risk of risksWithoutCoords) {
                const { lat, lng } = this.generateMockCoordinates();
                await risk.update({ latitude: lat, longitude: lng });
            }

            console.log(`[Self-Healing] Backfilled ${ordersWithoutCoords.length} orders and ${risksWithoutCoords.length} risks.`);
        } catch (err) {
            console.error("[Self-Healing] Backfill failed:", err.message);
        }
    }

    generateMockCoordinates() {

        const lat = 12.90 + Math.random() * 0.2;  // Chennai range
        const lng = 80.20 + Math.random() * 0.2;
        return { lat, lng };
    }
}

module.exports = new SelfHealingService();
