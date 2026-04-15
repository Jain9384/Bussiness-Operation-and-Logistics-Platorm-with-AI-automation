const { Shipment, sequelize } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

/**
 * Ensures the shipments table and seed data exist (Self-Healing)
 */
async function ensureDataExists() {
    try {
        const count = await Shipment.count().catch(() => -1);
        if (count <= 0) {
            logger.info('LogisticsController: shipments table missing or empty. Running self-healing setup.');
            const setupSql = fs.readFileSync(path.join(__dirname, '../database/shipment_setup.sql'), 'utf8');
            await sequelize.query(setupSql);
            
            // Trigger seeding in background if count was 0
            if (count === 0) {
                const { exec } = require('child_process');
                exec('node src/scripts/seed_shipments.js', (err) => {
                    if (err) logger.error('Self-healing seed failed:', err);
                });
            }
        }
    } catch (e) {
        logger.error('Self-healing check failed:', e.message);
    }
}

/**
 * GET /api/logistics/delays
 * Fetch delayed shipments with auto-calculated risk levels
 */
exports.getDelayedShipments = async (req, res) => {
    try {
        await ensureDataExists();

        const shipments = await Shipment.findAll({
            where: {
                delay_minutes: { [Op.gt]: 0 }
            },
            attributes: ['shipment_id', 'order_id', 'address', 'latitude', 'longitude', 'delay_minutes', 'risk_level', 'status'],
            order: [['delay_minutes', 'DESC']]
        });

        const formattedData = shipments.map(s => {
            const data = s.toJSON();
            
            // Auto-calculate risk level if missing or inconsistent
            if (!data.risk_level || data.risk_level === 'LOW') {
                if (data.delay_minutes > 60) data.risk_level = 'HIGH';
                else if (data.delay_minutes > 30) data.risk_level = 'MEDIUM';
                else data.risk_level = 'LOW';
            }
            
            return data;
        });

        res.json({
            success: true,
            count: formattedData.length,
            data: formattedData
        });
    } catch (error) {
        logger.error('LogisticsController: Fetch delays failed:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching logistics delays',
            error: error.message
        });
    }
};
