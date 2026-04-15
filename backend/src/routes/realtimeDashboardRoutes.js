const express = require('express');
const router = express.Router();
const { sequelize } = require('../config/database');
const logger = require('../utils/logger');
const vectorService = require('../services/vectorService');

/**
 * Fallback Dashboard API
 * Strictly returns data based on user-provided SQL queries.
 */

// 1. Geographic Risk Heatmap
router.get('/geo_risks', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT region, lat, lng, risk_score, risk_type, updated_at 
            FROM geo_risks 
            WHERE updated_at > NOW() - INTERVAL '24h' 
            ORDER BY risk_score DESC
        `);
        
        // AI Enhancement: Add vector similarity insights
        for (let row of results) {
            row.ai_insights = await vectorService.findSimilarRiskPatterns(null, row.risk_type);
        }

        res.json(results);
    } catch (error) {
        logger.error('[API] geo_risks failed:', error);
        res.status(500).json([]);
    }
});

// 2. Login Activity Matrix (Updated to Aggregate Daily Counts)
router.get('/login_activity', async (req, res) => {
    try {
        const { range = '30d' } = req.query;
        const interval = range === '7d' ? '7 days' : 
                         range === '1d' ? '1 day' : '30 days';

        const [results] = await sequelize.query(`
            SELECT DATE(login_time)::text AS date, COUNT(*)::int AS count
            FROM login_logs 
            WHERE login_time > NOW() - INTERVAL '${interval}'
            GROUP BY 1
            ORDER BY 1 ASC
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] login_activity failed:', error);
        res.status(500).json([]);
    }
});

// 3. Sales Overview
router.get('/sales', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT date_trunc('day', created_at) AS day, SUM(amount) AS revenue, COUNT(*) AS orders, product_category 
            FROM sales 
            GROUP BY 1,4 
            ORDER BY 1
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] sales failed:', error);
        res.status(500).json([]);
    }
});

// 4. Module Engagement
router.get('/module_engagement', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT module_id, module_name, user_id, action, duration_ms, created_at 
            FROM module_events 
            WHERE created_at > NOW() - INTERVAL '30d'
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] module_engagement failed:', error);
        res.status(500).json([]);
    }
});

// 5. Logistics Delay Heatmap
router.get('/logistics', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT route_id, origin, destination, delay_minutes, delay_reason, shipment_date 
            FROM logistics_delays 
            WHERE shipment_date > NOW() - INTERVAL '14d'
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] logistics failed:', error);
        res.status(500).json([]);
    }
});

// 6. Monthly Activity
router.get('/activity', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT date_trunc('month', event_date) AS month, event_type, COUNT(*) AS count 
            FROM activity_log 
            GROUP BY 1,2 
            ORDER BY 1
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] activity failed:', error);
        res.status(500).json([]);
    }
});

// 7. Critical Bottlenecks
router.get('/bottlenecks', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT process_id, process_name, queue_depth, avg_wait_ms, severity, detected_at 
            FROM bottlenecks 
            WHERE resolved_at IS NULL 
            ORDER BY severity DESC
        `);

        // AI Enhancement
        for (let row of results) {
            row.ai_anomalies = await vectorService.detectBottleneckAnomalies(null);
        }

        res.json(results);
    } catch (error) {
        logger.error('[API] bottlenecks failed:', error);
        res.status(500).json([]);
    }
});

// 8. Inventory Pressure
router.get('/inventory', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT product_id, product_name, stock_level, reorder_point, warehouse_id, last_updated 
            FROM inventory 
            WHERE stock_level < reorder_point * 1.2
        `);
        res.json(results);
    } catch (error) {
        logger.error('[API] inventory failed:', error);
        res.status(500).json([]);
    }
});

// 9. Risk Alerts
router.get('/risks', async (req, res) => {
    try {
        const [results] = await sequelize.query(`
            SELECT alert_id, alert_type, severity, entity_id, entity_type, message, created_at, acknowledged 
            FROM risk_alerts 
            WHERE acknowledged = false 
            ORDER BY severity DESC, created_at DESC
        `);

        // AI Enhancement
        for (let row of results) {
            row.similar_incidents = await vectorService.findSimilarAlerts(row.message, row.severity);
        }

        res.json(results);
    } catch (error) {
        logger.error('[API] risks failed:', error);
        res.status(500).json([]);
    }
});

// 10. AI Engine Strategy
router.get('/ai_engine', async (req, res) => {
    try {
        const dashboardController = require('../controllers/dashboardController');
        await dashboardController.getAIEngineInsights(req, res);
    } catch (error) {
        res.status(500).json({ success: false, message: 'AI Engine offline' });
    }
});

module.exports = router;
