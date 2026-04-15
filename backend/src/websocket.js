const socketIo = require('socket.io');
const { Client } = require('pg');
const logger = require('./utils/logger');
const { sequelize } = require('./config/database');

let io;

/**
 * Enterprise Real-Time WebSocket Server
 * Uses PostgreSQL LISTEN/NOTIFY for instant updates.
 */
const setupWebSocket = (server) => {
    io = socketIo(server, {
        cors: {
            origin: "*", 
            methods: ["GET", "POST"]
        }
    });

    // 1. Dedicated PG Client for LISTEN
    const pgClient = new Client({
        connectionString: process.env.DATABASE_URL || `postgresql://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || 'postgres'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '5432'}/${process.env.DB_NAME || 'logistics_platform'}`
    });

    pgClient.connect().then(() => {
        logger.info('[WS] PG client connected for LISTEN');
        pgClient.query('LISTEN dashboard_update');
        pgClient.query('LISTEN shipment_update');
    }).catch(err => logger.error('[WS] PG connect failed:', err));

    // 2. Handle Notification
    pgClient.on('notification', async (msg) => {
        try {
            if (msg.channel === 'shipment_update') {
                logger.info(`[WS] TRIGGER: shipment_update`);
                const data = await fetchModuleData('logistics');
                io.emit('dashboard_update', { module: 'logistics', data, timestamp: new Date() });
                return;
            }

            const payload = JSON.parse(msg.payload);
            const { table, action } = payload;
            
            logger.info(`[WS] TRIGGER: ${table} ${action}`);

            // Map table names to frontend modules
            const moduleMap = {
                'geo_risks': 'geo_risks',
                'login_events': 'login_activity',
                'user_login_logs': 'login_activity',
                'login_logs': 'login_activity',
                'sales': 'sales',
                'module_events': 'module_engagement',
                'shipments': 'logistics',
                'logistics_delays': 'logistics',
                'activity_log': 'activity',
                'bottlenecks': 'bottlenecks',
                'inventory': 'inventory',
                'risk_alerts': 'risks'
            };

            const moduleName = moduleMap[table];
            if (moduleName) {
                const data = await fetchModuleData(moduleName);
                io.emit('dashboard_update', { module: moduleName, data, timestamp: new Date() });
                logger.info(`[WS] Broadcasted ${moduleName} update to all clients`);
            }
        } catch (err) {
            logger.error('[WS] Notification processing error:', err.message);
        }
    });

    io.on('connection', (socket) => {
        logger.info(`[WS] Client connected: ${socket.id}`);
        socket.on('disconnect', () => logger.info(`[WS] Client disconnected: ${socket.id}`));
    });

    // 3. Periodic UI Feed for Operational Summary
    setInterval(async () => {
        try {
            const [pending] = await sequelize.query("SELECT COUNT(*)::int FROM orders WHERE status iLike '%pending%'");
            const [inTransit] = await sequelize.query("SELECT COUNT(*)::int FROM orders WHERE status iLike '%transit%'");
            const [completed] = await sequelize.query("SELECT COUNT(*)::int FROM orders WHERE status iLike '%completed%' AND DATE(created_at) = CURRENT_DATE");
            const [alerts] = await sequelize.query("SELECT COUNT(*)::int FROM inventory_assets WHERE current_stock < critical_threshold");
            
            // Proxy Customer Satisfaction since feedback table lacks metrics
            let satisfaction = "96"; 
            let avgDelivery = "2.4h";
            const [logistics] = await sequelize.query("SELECT avg_delivery_time_minutes, performance_score FROM logistics_performance ORDER BY date DESC LIMIT 1");
            if (logistics && logistics.length > 0) {
                satisfaction = Number(logistics[0].performance_score || 96).toFixed(0);
                const hrs = logistics[0].avg_delivery_time_minutes ? (logistics[0].avg_delivery_time_minutes / 60).toFixed(1) : "2.4";
                avgDelivery = hrs + "h";
            } else {
                // Secondary proxy if performance table is empty
                const [delay] = await sequelize.query("SELECT AVG(delay_minutes)::float AS avg FROM shipments");
                if (delay[0] && delay[0].avg) avgDelivery = (delay[0].avg / 60).toFixed(1) + "h";
            }

            const payload = {
                pending: pending[0].count,
                inTransit: inTransit[0].count,
                completed: completed[0].count,
                inventoryAlerts: alerts[0].count,
                avgDelivery: avgDelivery,
                satisfaction: satisfaction
            };
            
            io.emit("summary_update", payload);
        } catch(e) {
            logger.error('[WS] summary_update fetch error:', e.message);
        }
    }, 5000);

    // 4. Logistics Intelligence tracking emit
    setInterval(() => {
        io.emit('logistics_update', { timestamp: new Date() });
    }, 7000);

    // 5. Risk Trajectory refresh emit
    setInterval(() => {
        io.emit('risk_updated', { timestamp: new Date(), type: 'TRAJECTORY_TICK' });
    }, 10000);

    // 6. Security Archive (Audit Logs) real-time feed
    setInterval(async () => {
        try {
            const [logs] = await sequelize.query(`
                SELECT 
                    audit_id, domain, operation, principal_agent, payload, timestamp 
                FROM audit_logs 
                ORDER BY timestamp DESC 
                LIMIT 10
            `);
            io.emit('audit_update', { data: logs, timestamp: new Date() });
        } catch (err) {
            logger.error('[WS] audit_update fetch error:', err.message);
        }
    }, 5000);

    return io;
};

// In-memory cache for dashboard modules (10s TTL)
const moduleCache = {};
const CACHE_TTL = process.env.DASHBOARD_CACHE_TTL || 10000;

/**
 * Executes raw SQL queries to fetch the most up-to-date data for a specific dashboard module.
 */
async function fetchModuleData(moduleName, forceRefresh = false) {
    // 1. Check Cache
    const now = Date.now();
    if (!forceRefresh && moduleCache[moduleName] && (now - moduleCache[moduleName].timestamp < CACHE_TTL)) {
        return moduleCache[moduleName].data;
    }

    const queries = {
        geo_risks: "SELECT region, lat, lng, risk_score, risk_type FROM geo_risks WHERE updated_at > NOW() - INTERVAL '24h' ORDER BY risk_score DESC LIMIT 50",
        login_activity: "SELECT DATE(login_time)::text AS date, COUNT(*)::int AS count FROM login_logs WHERE login_time > NOW() - INTERVAL '30 days' GROUP BY 1 ORDER BY 1 ASC",
        sales: "SELECT DATE(created_at)::text AS day, SUM(total_amount)::float AS revenue, COUNT(*)::int AS orders FROM orders WHERE status = 'completed' GROUP BY 1 ORDER BY 1 LIMIT 30",
        module_engagement: "SELECT module_id, module_name, user_id, action, duration_ms FROM module_events WHERE created_at > NOW() - INTERVAL '30d' ORDER BY created_at DESC LIMIT 100",
        logistics: "SELECT shipment_id, order_id, address, latitude, longitude, delay_minutes, risk_level, status FROM shipments WHERE delay_minutes > 0 ORDER BY delay_minutes DESC LIMIT 50",
        activity: "SELECT date_trunc('month', event_date) AS month, event_type, COUNT(*) AS count FROM activity_log GROUP BY 1,2 ORDER BY 1 LIMIT 24",
        bottlenecks: "SELECT process_id, process_name, queue_depth, avg_wait_ms, severity FROM bottlenecks WHERE resolved_at IS NULL ORDER BY severity DESC LIMIT 20",
        inventory: "SELECT product_id, product_name, stock_level, reorder_point FROM inventory WHERE stock_level < reorder_point * 1.5 ORDER BY stock_level ASC LIMIT 100",
        risks: "SELECT alert_id, alert_type, severity, message, created_at FROM risk_alerts WHERE acknowledged = false ORDER BY severity DESC, created_at DESC LIMIT 50"
    };

    try {
        if (!queries[moduleName]) return [];
        const [results] = await sequelize.query(queries[moduleName]);
        
        // 2. Update Cache
        moduleCache[moduleName] = {
            data: results,
            timestamp: now
        };

        return results;
    } catch (err) {
        logger.error(`[WS] Query failed for ${moduleName}:`, err.message);
        return [];
    }
}

const getIO = () => io;

module.exports = { setupWebSocket, getIO, fetchModuleData };
