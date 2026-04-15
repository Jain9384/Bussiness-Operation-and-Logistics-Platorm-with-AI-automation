const logger = require('../utils/logger');
const { Risk, InventoryAsset } = require('../models');
const { evaluateRisk } = require('./riskEngine');

/**
 * Enterprise Low Stock Risk Service - Refactored for UUID & Sequelize
 */
async function scanAndCreateLowStockRisks() {
    try {
        const { getIO } = require('../websocket');
        const io = getIO();

        // 1. Fetch all assets
        const assets = await InventoryAsset.findAll();

        let created = 0;
        let resolved = 0;

        for (const asset of assets) {
            const evaluation = evaluateRisk(asset);

            if (evaluation.status === "RISK") {
                // UPSERT Risk
                const [risk, created_new] = await Risk.findOrCreate({
                    where: { 
                        reference_id: String(asset.id),
                        status: 'Active',
                        risk_type: 'Low Stock'
                    },
                    defaults: {
                        module: 'inventory',
                        risk_level: evaluation.severity,
                        description: `${asset.asset_name} is below critical threshold. Current: ${asset.current_stock || 0}`,
                    }
                });

                if (!created_new) {
                    await risk.update({
                        risk_level: evaluation.severity,
                        description: `${asset.asset_name} is below critical threshold. Current: ${asset.current_stock || 0}`,
                        updated_at: new Date()
                    });
                }
                created++;
            } else {
                // Resolve existing risk if stock is now sufficient
                const updatedCount = await Risk.update(
                    { status: 'Resolved', resolved_at: new Date() },
                    { 
                        where: { 
                            reference_id: String(asset.id), 
                            status: 'Active',
                            risk_type: 'Low Stock'
                        } 
                    }
                );
                if (updatedCount[0] > 0) resolved++;
            }
        }

        if (io) io.emit("risk_updated", { source: 'background_scan' });

        logger.info(`[LowStockRisk] Scan complete. Risks tracked: ${created}, Resolved: ${resolved}`);
        return { success: true };

    } catch (error) {
        logger.error('[LowStockRisk] Scan failed:', error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Specific resolve function for restock events
 */
async function resolveRestockedRisks() {
    return await scanAndCreateLowStockRisks();
}

module.exports = { scanAndCreateLowStockRisks, resolveRestockedRisks };
