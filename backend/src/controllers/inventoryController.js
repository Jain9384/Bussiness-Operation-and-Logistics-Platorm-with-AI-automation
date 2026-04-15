const { models } = require('../config/database');
const { InventoryAsset, StockMovement, Risk, AuditLog, Alert } = models;
const agiService = require('../services/agiService');
const logger = require('../utils/logger');
const { Op, literal } = require('sequelize');
const { sequelize } = require('../config/database');


/**
 * Get all inventory assets (New Construction Architecture)
 */
exports.getAllInventoryAssets = async (req, res) => {
    try {
        const { search, low_stock_only, sort_by = 'asset_name', sort_order = 'ASC', page = 1, limit = 100 } = req.query;
        let query = `
            SELECT 
                id,
                id AS inventory_id,
                asset_name,
                sku,
                depot,
                depot AS location,
                unit,
                critical_threshold,
                critical_threshold AS threshold,
                current_stock,
                current_stock AS quantity,
                unit_price,
                unit_price AS price
            FROM inventory_assets WHERE 1=1`;
        let queryParams = [];
        let paramIndex = 1;

        if (search) {
            query += ` AND (asset_name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex})`;
            queryParams.push(`%${search}%`);
            paramIndex++;
        }

        if (low_stock_only === 'true') {
            query += ` AND current_stock <= critical_threshold`;
        }

        const validSortOrders = ['ASC', 'DESC'];
        const currentSortOrder = validSortOrders.includes(sort_order.toUpperCase()) ? sort_order.toUpperCase() : 'ASC';
        const validSortColumns = ['asset_name', 'unit_price', 'current_stock'];
        const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'asset_name';

        query += ` ORDER BY ${sortColumn} ${currentSortOrder}`;

        const parsedLimit = parseInt(limit, 10) || 100;
        const parsedPage = parseInt(page, 10) || 1;
        const offset = (parsedPage - 1) * parsedLimit;

        query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        queryParams.push(parsedLimit, offset);

        const result = await sequelize.query(query, { bind: queryParams, type: sequelize.QueryTypes.SELECT });
        
        // Get total count for pagination
        let countQuery = 'SELECT COUNT(*) as exact_count FROM inventory_assets WHERE 1=1';
        let countParams = [];
        if (search) {
            countQuery += ` AND (asset_name ILIKE $1 OR sku ILIKE $1)`;
            countParams.push(`%${search}%`);
        }
        if (low_stock_only === 'true') {
            countQuery += ` AND current_stock <= critical_threshold`;
        }
        const countResult = await sequelize.query(countQuery, { bind: countParams, type: sequelize.QueryTypes.SELECT });
        const totalRows = parseInt(countResult[0].exact_count, 10);

        res.json({
            success: true,
            data: result,
            pagination: {
                total: totalRows,
                page: parsedPage,
                limit: parsedLimit,
                totalPages: Math.ceil(totalRows / parsedLimit)
            }
        });
    } catch (error) {
        logger.error('Error fetching inventory assets:', error);
        res.status(500).json({ success: false, message: 'Error fetching inventory', error: error.message });
    }
};

exports.registerInventoryAsset = async (req, res) => {
    try {
        const { asset_name, sku, unit, quantity, price, location, threshold } = req.body;
        const depot = req.body.depot || location;
        const critical_threshold = threshold || Math.round((parseFloat(quantity) || 0) * 0.2);
        
        // Proactive check for duplicate SKU to provide better error message
        const existingAsset = await InventoryAsset.findOne({ where: { sku } });
        if (existingAsset) {
            return res.status(409).json({ 
                success: false, 
                message: `Duplicate SKU: Asset with identifier ${sku} already exists.` 
            });
        }

        const asset = await InventoryAsset.create({
            asset_name,
            sku,
            depot,
            unit: unit || 'Units',
            critical_threshold,
            current_stock: parseInt(quantity, 10) || 0,
            unit_price: parseFloat(price) || 0,
            status: 'Active'
        });

        // Standardized Risk Flow (Evaluate -> Upsert/Resolve -> Emit)
        setImmediate(async () => {
            try {
                const { evaluateRisk } = require('../services/riskEngine');
                const { getIO, emitAnalyticsUpdate } = require('../websocket');
                const io = getIO();

                const evaluation = evaluateRisk({
                    asset_name,
                    current_stock: asset.current_stock,
                    critical_threshold: asset.critical_threshold
                });

                if (evaluation.status === "RISK") {
                    await Risk.create({
                        asset_name: asset.asset_name,
                        issue_type: 'Low Stock',
                        risk_level: evaluation.severity,
                        risk_score: evaluation.severity === 'CRITICAL' ? 9.5 : 7.5,
                        reason: `${asset.asset_name} is below critical threshold.`,
                        suggested_action: `Restock immediately.`,
                        status: 'active',
                        source_module: 'inventory',
                        reference_id: asset.sku
                    });
                }

                if (io) {
                    io.emit("risk_updated", { asset_name: asset.asset_name, status: evaluation.status, severity: evaluation.severity });
                    io.emit('inventory_update', { event: 'asset_registered', sku: asset.sku });
                }
                emitAnalyticsUpdate('inventory_changed');
            } catch (err) {
                logger.error('[Register] Risk update failed:', err.message);
            }
        });

        res.json({ success: true, message: 'Asset registered successfully', data: asset });
    } catch (error) {
        logger.error(`Error registering asset [${sku}]:`, error.message);
        res.status(500).json({ success: false, message: 'Error registering asset', error: error.message });
    }
};

/**
 * Update inventory asset (New Construction Architecture)
 */
exports.updateInventoryAsset = async (req, res) => {
    try {
        const { id } = req.params;
        const { asset_name, location, depot, unit, threshold, quantity, price } = req.body;
        
        const asset = await InventoryAsset.findByPk(id);
        if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

        const updates = {};
        if (asset_name !== undefined) updates.asset_name = asset_name;
        if (depot !== undefined || location !== undefined) updates.depot = depot || location;
        if (unit !== undefined) updates.unit = unit;
        if (threshold !== undefined) updates.critical_threshold = threshold;
        if (quantity !== undefined) updates.current_stock = parseInt(quantity, 10);
        if (price !== undefined) updates.unit_price = parseFloat(price);

        await asset.update(updates);

        // Standardized Risk Flow (Evaluate -> Upsert/Resolve -> Emit)
        setImmediate(async () => {
            try {
                const { evaluateRisk } = require('../services/riskEngine');
                const { getIO, emitAnalyticsUpdate } = require('../websocket');
                const io = getIO();

                const evaluation = evaluateRisk({
                    asset_name: asset.asset_name,
                    current_stock: asset.current_stock,
                    critical_threshold: asset.critical_threshold
                });

                if (evaluation.status === "RISK") {
                    await Risk.upsert({
                        asset_name: asset.asset_name,
                        issue_type: 'Low Stock',
                        risk_level: evaluation.severity,
                        risk_score: evaluation.severity === 'CRITICAL' ? 9.5 : 7.5,
                        reason: `${asset.asset_name} is below critical threshold.`,
                        suggested_action: `Restock immediately.`,
                        status: 'active',
                        source_module: 'inventory',
                        reference_id: String(asset.id)
                    });
                } else {
                    await Risk.update(
                        { status: 'resolved', resolved_at: new Date() },
                        { where: { asset_name: asset.asset_name, issue_type: 'Low Stock', status: 'active' } }
                    );
                }

                if (io) {
                    io.emit("risk_updated", { asset_name: asset.asset_name, status: evaluation.status, severity: evaluation.severity });
                    io.emit('inventory_update', { event: 'asset_updated', id: asset.id });
                }
                emitAnalyticsUpdate('inventory_changed');
            } catch (err) {
                logger.error('[UpdateAsset] Risk update failed:', err.message);
            }
        });

        res.json({ success: true, data: asset });
    } catch (error) {
        logger.error('Error updating inventory asset:', error);
        res.status(500).json({ success: false, message: 'Error updating asset', error: error.message });
    }
};

/**
 * Semantic Vector Search fallback
 */
function cosineSimilarity(vec1, vec2) {
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    for (let i = 0; i < vec1.length; i++) {
        dotProduct += vec1[i] * vec2[i];
        norm1 += vec1[i] * vec1[i];
        norm2 += vec2[i] * vec2[i];
    }
    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

/**
 * Semantic search across inventory
 */
exports.searchInventoryAssets = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ success: false, message: 'Query implicitly required' });

        const OpenAI = require('openai');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        
        const embedResponse = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: q
        });
        const queryVector = embedResponse.data[0].embedding;

        // Fetch all assets with embeddings
        const scoredAssets = allAssets.map(asset => {
            const assetVec = typeof asset.embedding === 'string' ? JSON.parse(asset.embedding) : asset.embedding;
            const score = cosineSimilarity(queryVector, assetVec);
            return { ...asset, location: asset.depot, score };
        });

        // Sort descending
        scoredAssets.sort((a, b) => b.score - a.score);

        // Return top 5
        const top5 = scoredAssets.slice(0, 5).map(a => {
            const { embedding, ...cleanAsset } = a;
            return cleanAsset;
        });

        res.json({ success: true, data: top5 });
    } catch (error) {
        logger.error('Error matching semantic search:', error);
        res.status(500).json({ success: false, message: 'Semantic search failed', error: error.message });
    }
};

/**
 * Get low stock alerts from the Alert model
 */
exports.getLowStockItems = async (req, res) => {
    try {
        const lowItems = await InventoryAsset.findAll({
            where: literal('"current_stock" <= "critical_threshold"')
        });

        res.json({
            success: true,
            data: lowItems
        });
    } catch (error) {
        logger.error('Error fetching low stock:', error);
        res.status(500).json({ success: false, message: 'Error fetching low stock items' });
    }
};

/**
 * Get single product by SKU or Name (Inventory Assets Version)
 */
exports.getProductBySku = async (req, res) => {
    try {
        const { sku } = req.params;
        const result = await sequelize.query(
            'SELECT id, asset_name, sku, depot, unit, current_stock, unit_price, critical_threshold FROM inventory_assets WHERE sku = $1 OR asset_name ILIKE $2 LIMIT 1',
            { bind: [sku, `%${sku}%`], type: sequelize.QueryTypes.SELECT }
        );

        if (!result || result.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const product = result[0];
        res.json({
            success: true,
            data: {
                product_name: product.asset_name,
                sku: product.sku,
                depot: product.depot,
                location: product.depot,
                current_stock: product.current_stock,
                critical_threshold: product.critical_threshold,
                threshold: product.critical_threshold,
                price: product.unit_price,
                unit: product.unit
            }
        });
    } catch (error) {
        logger.error('Error fetching product by SKU:', error);
        res.status(500).json({ success: false, message: 'Error fetching product' });
    }
};

/**
 * Get inventory summary statistics (Inventory Assets Version)
 */
exports.getInventoryAssetsSummary = async (req, res) => {
    try {
        const stats = await sequelize.query(
            `SELECT 
                COUNT(*) AS total_products,
                COALESCE(SUM(current_stock), 0) AS total_units,
                COALESCE(SUM(current_stock * unit_price), 0) AS total_value,
                COUNT(*) FILTER (WHERE current_stock <= critical_threshold) AS low_stock
             FROM inventory_assets`,
            { type: sequelize.QueryTypes.SELECT }
        );

        const s = stats[0];
        res.json({
            success: true,
            data: {
                total_products: parseInt(s.total_products, 10),
                total_units: parseInt(s.total_units, 10),
                total_value: parseFloat(s.total_value),
                low_stock: parseInt(s.low_stock, 10)
            }
        });
    } catch (error) {
        logger.error('Error fetching inventory assets summary:', error);
        res.status(500).json({ success: false, message: 'Error fetching summary' });
    }
};

/**
 * Get low stock items (Inventory Assets Version)
 */
exports.getInventoryAssetsLowStock = async (req, res) => {
    try {
        const items = await sequelize.query(
            'SELECT id, asset_name, sku, current_stock, critical_threshold as threshold, unit_price FROM inventory_assets WHERE current_stock <= critical_threshold',
            { type: sequelize.QueryTypes.SELECT }
        );
        res.json({ success: true, data: items });
    } catch (error) {
        logger.error('Error fetching low stock assets:', error);
        res.status(500).json({ success: false, message: 'Error fetching low stock' });
    }
};

/**
 * Create new inventory item
 */
exports.createInventoryItem = async (req, res) => {
    try {
        // Map payload fields to DB structure if frontend format differs
        const payload = { ...req.body };
        if (payload.item_name) {
            payload.asset_name = payload.item_name;
            delete payload.item_name;
        }
        if (payload.quantity !== undefined) {
            payload.current_stock = payload.quantity;
        }
        if (payload.unit_price !== undefined) {
            payload.unit_price = payload.unit_price;
        }

        const item = await InventoryAsset.create(payload);

        res.status(201).json({
            success: true,
            data: item
        });

        // Background notifications
        (async () => {
            try {
                await agiService.notifyInventoryChange('item_created', item.id, {
                    initial_quantity: item.quantity
                });

                // Trigger real-time analytics update
                const { emitAnalyticsUpdate } = require('../websocket');
                emitAnalyticsUpdate('inventory_changed');
            } catch (err) {
                logger.error('Background AGI notification failed for creation:', err);
            }
        })();
    } catch (error) {
        logger.error('Error creating inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating inventory item',
            error: error.message
        });
    }
};

/**
 * Update inventory item
 */
exports.updateInventoryItem = async (req, res) => {
    try {
        const { id } = req.params;
        const item = await InventoryAsset.findByPk(id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        const payload = { ...req.body };
        if (payload.item_name) {
            payload.asset_name = payload.item_name;
            delete payload.item_name;
        }
        if (payload.quantity !== undefined) {
            payload.current_stock = payload.quantity;
        }

        await item.update(payload);

        res.json({
            success: true,
            data: item
        });

        // Standardized Risk Flow (Evaluate -> Upsert/Resolve -> Emit)
        setImmediate(async () => {
            try {
                const { evaluateRisk } = require('../services/riskEngine');
                const { getIO } = require('../websocket');
                const io = getIO();

                const evaluation = evaluateRisk(item);

                if (evaluation.status === "RISK") {
                    await Risk.create({
                        asset_name: item.asset_name,
                        issue_type: 'Low Stock',
                        risk_level: evaluation.severity,
                        risk_score: evaluation.severity === 'CRITICAL' ? 9.5 : 7.5,
                        reason: `${item.asset_name} is below critical threshold.`,
                        suggested_action: `Restock immediately.`,
                        status: 'active',
                        source_module: 'inventory',
                        reference_id: String(item.id)
                    });
                } else {
                    await Risk.update({ status: 'resolved', resolved_at: new Date() }, {
                        where: { asset_name: item.asset_name, issue_type: 'Low Stock', status: 'active' }
                    });
                }

                if (io) io.emit("risk_updated", { asset_name: item.asset_name, status: evaluation.status, severity: evaluation.severity });
                
                // Trigger real-time analytics update
                const { emitAnalyticsUpdate } = require('../websocket');
                emitAnalyticsUpdate('inventory_changed');
            } catch (err) {
                logger.error('Background risk update failed:', err);
            }
        });
    } catch (error) {
        logger.error('Error updating inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating inventory item',
            error: error.message
        });
    }
};

/**
 * Delete inventory item
 */
exports.deleteInventoryItem = async (req, res) => {
    try {
        const { id } = req.params;

        const item = await InventoryAsset.findByPk(id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        const itemInfo = item.toJSON();

        // Cascade manually if needed, or rely on DB constraints. 
        // For security in refactor, we'll try to clean up related movements.
        await StockMovement.destroy({ where: { asset_id: id } });
        await Alert.destroy({ where: { reference_id: String(id) } });

        await item.destroy({ force: true });

        try {
            await AuditLog.create({
                action: 'DELETE',
                module: 'INVENTORY',
                reference_id: id,
                details: { before: itemInfo, after: null },
                user_id: req.user?.id || req.user?.user_id
            });
        } catch (auditError) { }

        res.json({
            success: true,
            message: 'Inventory item deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting inventory item',
            error: error.message
        });
    }
};

/**
 * Restock inventory assets (New Construction Architecture)
 */
exports.restockItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, unit_cost, notes, reference_id } = req.body;

        const updateQuery = `
            UPDATE inventory_assets 
            SET current_stock = current_stock + $1, unit_price = COALESCE($2, unit_price)
            WHERE id = $3 
            RETURNING *
        `;
        const result = await sequelize.query(updateQuery, {
            bind: [parseInt(quantity, 10), unit_cost, id],
            type: sequelize.QueryTypes.UPDATE
        });

        if (!result[1]) return res.status(404).json({ success: false, message: 'Asset not found' });
        const updatedAsset = result[0][0];

        // Standardized Risk Flow (Evaluate -> Upsert/Resolve -> Emit)
        setImmediate(async () => {
            try {
                const { evaluateRisk } = require('../services/riskEngine');
                const { getIO } = require('../websocket');
                const io = getIO();

                const evaluation = evaluateRisk(updatedAsset);

                if (evaluation.status === "RISK") {
                    await sequelize.query(`
                        INSERT INTO risks (
                            id, asset_name, issue_type, risk_level, risk_score, 
                            reason, suggested_action, status, source_module, reference_id, created_at, updated_at
                        )
                        VALUES (gen_random_uuid(), $1, 'Low Stock', $2, $3, $4, $5, 'active', 'inventory', $6, NOW(), NOW())
                        ON CONFLICT (asset_name, issue_type) WHERE status = 'active'
                        DO UPDATE SET risk_level = EXCLUDED.risk_level, risk_score = EXCLUDED.risk_score, updated_at = NOW();
                    `, { bind: [updatedAsset.asset_name, evaluation.severity, evaluation.severity === 'CRITICAL' ? 9.5 : 7.5, `${updatedAsset.asset_name} is below critical threshold.`, `Restock immediately.`, String(updatedAsset.id)] });
                } else {
                    await sequelize.query(`
                        UPDATE risks SET status = 'resolved', resolved_at = NOW()
                        WHERE asset_name = $1 AND issue_type = 'Low Stock' AND status = 'active';
                    `, { bind: [updatedAsset.asset_name] });
                }

                if (io) io.emit("risk_updated", { asset_name: updatedAsset.asset_name, status: evaluation.status, severity: evaluation.severity });
            } catch (err) {
                logger.error('[Restock] Risk update failed:', err.message);
            }
        });

        res.json({
            success: true,
            data: {
                item_id: id,
                new_quantity: updatedAsset.current_stock,
                restocked_amount: quantity
            }
        });
    } catch (error) {
        logger.error('Error restocking asset:', error);
        res.status(500).json({ success: false, message: 'Error restocking asset', error: error.message });
    }
};

/**
 * Process low stock alert with AI
 */
exports.processLowStockAlert = async (req, res) => {
    try {
        const { alert_id } = req.params;

        const alert = await LowStockAlert.findByPk(alert_id, {
            include: [{ model: Inventory, as: 'inventory' }]
        });

        if (!alert) {
            return res.status(404).json({ success: false, message: 'Alert not found' });
        }

        const item = alert.inventory;
        const forecast = { predicted_demand: (item.reorder_threshold || 10) * 2, velocity: 1.5 }; // specific mock
        const optimal_qty = Math.max(
            parseInt(forecast.predicted_demand * (item.lead_time_days || 7) / 30) + parseInt((item.reorder_threshold || 10) * 0.5) - item.current_stock,
            item.reorder_threshold || 10
        );
        const best_supplier = item.supplier_name || 'Preferred AGI Supplier';

        let urgency = 0.5;
        if (item.current_stock === 0) urgency = 1.0;
        else urgency = Math.min((1 - (item.current_stock / (item.reorder_threshold || 10))) * forecast.velocity, 1.0);

        await alert.update({
            recommended_quantity: optimal_qty,
            recommended_supplier: best_supplier,
            estimated_demand: forecast.predicted_demand,
            urgency_score: urgency
        });

        if (item.auto_reorder_enabled && urgency > 0.8) {
            await agiService.requestAutonomousReorder(alert);
        }

        res.json({
            success: true,
            data: {
                alert_id,
                recommendations: {
                    quantity: optimal_qty,
                    supplier: best_supplier,
                    urgency: urgency,
                    estimated_cost: optimal_qty * (item.price || item.cost || 50)
                },
                forecast
            }
        });

    } catch (error) {
        logger.error('Error processing alert:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing alert',
            error: error.message
        });
    }
};

/**
 * Get all assets from the unified ledger
 */
exports.getAssetLedger = async (req, res) => {
    try {
        const assets = await InventoryAsset.findAll({
            order: [['asset_name', 'ASC']]
        });
        res.json({ success: true, data: assets });
    } catch (error) {
        logger.error('Error fetching inventory assets:', error);
        res.status(500).json({ success: false, message: 'Error fetching assets' });
    }
};

/**
 * Register a single asset in the ledger
 */
exports.registerAssetLedger = async (req, res) => {
    try {
        const asset = await InventoryAsset.create(req.body);
        res.status(201).json({ success: true, data: asset });
    } catch (error) {
        logger.error('Error registering inventory asset:', error);
        res.status(500).json({ success: false, message: 'Error registering asset' });
    }
};

/**
 * Bulk save assets (Migration / Integration)
 */
exports.bulkSaveAssets = async (req, res) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items)) {
            return res.status(400).json({ success: false, message: 'Items array required' });
        }

        const results = [];
        for (const item of items) {
            try {
                // Map common fields for bulk import
                const mappedItem = {
                    ...item,
                    current_stock: item.current_stock || item.quantity || 0,
                    unit_price: item.unit_price || item.price || 0,
                    critical_threshold: item.critical_threshold || item.threshold || 10,
                    depot: item.depot || item.location
                };

                const [asset, created] = await InventoryAsset.findOrCreate({
                    where: { sku: item.sku },
                    defaults: mappedItem
                });
                
                if (!created) {
                    await asset.update(mappedItem);
                }
                results.push(asset);
            } catch (itemError) {
                logger.error(`Failed to process item ${item.sku}:`, itemError.message);
            }
        }

        res.json({ success: true, message: `${results.length} items processed successfully`, data: results });
    } catch (error) {
        logger.error('Error during bulk saving assets:', error);
        res.status(500).json({ success: false, message: 'Error during bulk operation' });
    }
};

module.exports = {
    getAllInventory: exports.getAllInventory,
    getLowStockItems: exports.getLowStockItems,
    getInventorySummary: exports.getInventorySummary,
    getProductBySku: exports.getProductBySku,
    createInventoryItem: exports.createInventoryItem,
    updateInventoryItem: exports.updateInventoryItem,
    deleteInventoryItem: exports.deleteInventoryItem,
    restockItem: exports.restockItem,
    processLowStockAlert: exports.processLowStockAlert,
    getAllInventoryAssets: exports.getAllInventoryAssets,
    searchInventoryAssets: exports.searchInventoryAssets,
    registerInventoryAsset: exports.registerInventoryAsset,
    getAssetLedger: exports.getAssetLedger,
    registerAssetLedger: exports.registerAssetLedger,
    bulkSaveAssets: exports.bulkSaveAssets,
    getInventoryAssetsSummary: exports.getInventoryAssetsSummary,
    getInventoryAssetsLowStock: exports.getInventoryAssetsLowStock,
    updateInventoryAsset: exports.updateInventoryAsset
};
